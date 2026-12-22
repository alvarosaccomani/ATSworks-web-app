import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SharedDataService } from '../../../../core/services/shared-data.service';
import { BudgetCatalogService } from '../../../../core/services/budget-catalog.service';
import { CompaniesSettingsService } from '../../../../core/services/companies-settings.service';
import { BudgetCatalogItem } from '../../../../core/interfaces/budget';
import { formatCurrencyARS } from '../../../../core/utils/budget-math.util';

@Component({
  selector: 'app-budget-catalog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    HeaderComponent,
    PaginationComponent
  ],
  templateUrl: './budget-catalog.component.html',
  styleUrl: './budget-catalog.component.scss',
})
export class BudgetCatalogComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly sharedDataService = inject(SharedDataService);
  private readonly catalogService = inject(BudgetCatalogService);
  private readonly companiesSettingsService = inject(CompaniesSettingsService);

  public headerConfig: any = {
    title: "CATALOGO DE PRESUPUESTOS",
    description: "Listado de Items de Presupuestos.",
    icon: "fas fa-clipboard-list fa-fw"
  };

  public selectedCompany: any = null;
  public items: BudgetCatalogItem[] = [];
  public isLoading = false;

  public searchFilter = '';
  public calculatorKeyFilter = '';
  public page = 1;
  public perPage = 20;
  public numElements = 0;

  public get totalPages(): number {
    return Math.max(1, Math.ceil(this.numElements / this.perPage));
  }

  public activeCatalogItems: BudgetCatalogItem[] = [];
  private hasEnabledPvcSetting = false;

  public get isPvcEnabled(): boolean {
    return (
      this.hasEnabledPvcSetting ||
      this.items.some((i) => i.bcat_calculatorkey === 'pvc_ceiling') ||
      this.activeCatalogItems.some((i) => i.bcat_calculatorkey === 'pvc_ceiling')
    );
  }

  public ngOnInit(): void {
    this.sharedDataService.selectedCompany$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((company) => {
        this.selectedCompany = company;
        if (company?.cmp_uuid) {
          this.loadItems();
          this.loadActiveCatalogItems(company.cmp_uuid);
          this.loadCompanyPvcSettings(company.cmp_uuid);
        }
      });
  }

  public loadItems(): void {
    if (!this.selectedCompany?.cmp_uuid) {
      return;
    }
    this.isLoading = true;
    this.catalogService
      .getCatalogItems(
        this.selectedCompany.cmp_uuid,
        this.calculatorKeyFilter || undefined,
        this.searchFilter || undefined,
        this.page,
        this.perPage
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.items = res?.data || [];
          this.numElements = res?.totalItems ?? this.items.length;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
  }

  public onSearch(): void {
    this.page = 1;
    this.loadItems();
  }

  public onPageChange(newPage: number): void {
    this.page = newPage;
    this.loadItems();
  }

  public deleteItem(item: BudgetCatalogItem): void {
    if (!this.selectedCompany?.cmp_uuid || !item.bcat_uuid) {
      return;
    }
    Swal.fire({
      title: '¿Eliminar ítem?',
      text: `Se eliminará "${item.bcat_name}" del catálogo.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.catalogService
          .deleteCatalogItem(this.selectedCompany.cmp_uuid, item.bcat_uuid)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => this.loadItems(),
            error: (err) => {
              Swal.fire('Error', err?.error?.message || 'No se pudo eliminar el ítem.', 'error');
            }
          });
      }
    });
  }

  public formatCurrency(value: number): string {
    return formatCurrencyARS(value);
  }

  private loadActiveCatalogItems(cmp_uuid: string): void {
    this.catalogService
      .getCatalogItems(cmp_uuid, undefined, undefined, 1, 200)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.activeCatalogItems = (res?.data || []).filter((c) => c.bcat_active);
        }
      });
  }

  private loadCompanyPvcSettings(cmp_uuid: string): void {
    this.companiesSettingsService
      .getCompaniesSettings(cmp_uuid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          const settings = res?.data || [];
          const enabledSetting = settings.find(
            (s) =>
              s.cmps_key === 'enabled_calculators' ||
              s.cmps_parameter === 'enabled_calculators'
          );
          this.hasEnabledPvcSetting = Boolean(
            enabledSetting?.cmps_value &&
              enabledSetting.cmps_value.includes('pvc_ceiling')
          );
        }
      });
  }
}
