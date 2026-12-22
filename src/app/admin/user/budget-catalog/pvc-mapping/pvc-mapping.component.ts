import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { SharedDataService } from '../../../../core/services/shared-data.service';
import { BudgetCatalogService } from '../../../../core/services/budget-catalog.service';
import { CompaniesSettingsService } from '../../../../core/services/companies-settings.service';
import { DataTypesService } from '../../../../core/services/data-types.service';
import { resolveDataTypeUuidForUiSetting } from '../../../../core/utils/catalog-resolver';
import { CompanySettingInterface } from '../../../../core/interfaces/company-setting';
import { BudgetCatalogItem } from '../../../../core/interfaces/budget';
import {
  PVC_CATALOG_ROLES,
  PvcCatalogRoleMapping,
  autoDetectPvcRoleMapping
} from '../../budgets/calculators/pvc-ceiling/pvc-calculator.util';

@Component({
  selector: 'app-pvc-mapping',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    HeaderComponent
  ],
  templateUrl: './pvc-mapping.component.html',
  styleUrl: './pvc-mapping.component.scss',
})
export class PvcMappingComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly sharedDataService = inject(SharedDataService);
  private readonly catalogService = inject(BudgetCatalogService);
  private readonly companiesSettingsService = inject(CompaniesSettingsService);
  private readonly dataTypesService = inject(DataTypesService);

  private stringDataTypeUuid = '';

  public headerConfig: any = {
    title: 'MAPEO DE CALCULADORA PVC',
    description: 'Configuración de roles del catálogo para cielorrasos PVC.',
    icon: 'fas fa-sliders-h fa-fw'
  };

  public selectedCompany: any = null;
  public pvcRoles = PVC_CATALOG_ROLES;
  public pvcRoleMapping: PvcCatalogRoleMapping = {};
  public activeCatalogItems: BudgetCatalogItem[] = [];
  public isLoading = false;
  public isSaving = false;
  private pvcMappingSetting: CompanySettingInterface | null = null;

  public ngOnInit(): void {
    this.sharedDataService.selectedCompany$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((company) => {
        this.selectedCompany = company;
        if (company?.cmp_uuid) {
          this.loadData(company.cmp_uuid);
        }
      });
  }

  private loadData(cmp_uuid: string): void {
    this.isLoading = true;
    forkJoin({
      catalog: this.catalogService.getCatalogItems(cmp_uuid, undefined, undefined, 1, 200),
      settings: this.companiesSettingsService.getCompaniesSettings(cmp_uuid),
      dataTypes: this.dataTypesService.getDataTypes(cmp_uuid)
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ catalog, settings, dataTypes }) => {
          this.isLoading = false;
          this.stringDataTypeUuid = resolveDataTypeUuidForUiSetting(
            'string',
            dataTypes?.data || []
          );
          this.activeCatalogItems = (catalog?.data || []).filter((c) => c.bcat_active);

          const settingsList = settings?.data || [];
          this.pvcMappingSetting =
            settingsList.find(
              (s) =>
                s.cmps_key === 'budget_role_mapping_pvc_ceiling' ||
                s.cmps_parameter === 'budget_role_mapping_pvc_ceiling'
            ) || null;

          let savedMapping: PvcCatalogRoleMapping = {};
          if (this.pvcMappingSetting?.cmps_value) {
            try {
              const parsed = JSON.parse(this.pvcMappingSetting.cmps_value);
              savedMapping = parsed && typeof parsed === 'object' ? parsed : {};
            } catch {
              savedMapping = {};
            }
          }

          this.pvcRoleMapping = autoDetectPvcRoleMapping(
            this.activeCatalogItems,
            savedMapping
          );
        },
        error: () => {
          this.isLoading = false;
        }
      });
  }

  public savePvcRoleMapping(): void {
    if (!this.selectedCompany?.cmp_uuid || this.isSaving) {
      return;
    }

    const cleanedMapping: PvcCatalogRoleMapping = {};
    for (const role of this.pvcRoles) {
      const value = this.pvcRoleMapping[role.key];
      if (value) {
        cleanedMapping[role.key] = value;
      }
    }

    const serialized = JSON.stringify(cleanedMapping);
    this.isSaving = true;

    const request$ = this.pvcMappingSetting?.cmps_uuid
      ? this.companiesSettingsService.updateCompanySetting({
          ...this.pvcMappingSetting,
          cmp_uuid: this.selectedCompany.cmp_uuid,
          cmps_value: serialized
        })
      : this.companiesSettingsService.saveCompanySetting({
          cmp_uuid: this.selectedCompany.cmp_uuid,
          cmps_key: 'budget_role_mapping_pvc_ceiling',
          cmps_parameter: 'budget_role_mapping_pvc_ceiling',
          cmps_description: 'Mapeo de roles del catálogo para calculadora de PVC',
          cmps_value: serialized,
          cmps_group: 'budgets',
          dtp_uuid: this.stringDataTypeUuid
        });

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        this.isSaving = false;
        if (res?.data) {
          this.pvcMappingSetting = res.data;
        }
        Swal.fire({
          icon: 'success',
          title: 'Mapeo guardado',
          text: 'El mapeo de roles de la calculadora PVC se guardó correctamente.',
          timer: 1800,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate(['/admin/user/budget-catalog']);
        });
      },
      error: (err) => {
        this.isSaving = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err?.error?.message || 'No se pudo guardar el mapeo de roles.'
        });
      }
    });
  }
}
