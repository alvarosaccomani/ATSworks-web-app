import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { SharedDataService } from '../../../../core/services/shared-data.service';
import { BudgetCatalogService } from '../../../../core/services/budget-catalog.service';
import {
  BudgetCatalogItem,
  BudgetItemCategory
} from '../../../../core/interfaces/budget';

@Component({
  selector: 'app-budget-item-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent],
  templateUrl: './budget-item-form.component.html',
  styleUrl: './budget-item-form.component.scss',
})
export class BudgetItemFormComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sharedDataService = inject(SharedDataService);
  private readonly catalogService = inject(BudgetCatalogService);

  public headerConfig: any = {
    title: 'ARTÍCULO DE CATÁLOGO',
    description: 'Crear o editar ítem del catálogo de presupuestos.',
    icon: 'fas fa-clipboard-list fa-fw'
  };

  public selectedCompany: any = null;
  public bcatUuid: string | null = null;
  public isLoading = false;
  public isSaving = false;
  public formModel: Partial<BudgetCatalogItem> = this.createEmptyForm();

  public get isEditing(): boolean {
    return Boolean(this.bcatUuid && this.bcatUuid !== 'new');
  }

  public ngOnInit(): void {
    this.sharedDataService.selectedCompany$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((company) => {
        this.selectedCompany = company;
        if (company?.cmp_uuid && this.isEditing && this.bcatUuid) {
          this.loadItem(company.cmp_uuid, this.bcatUuid);
        }
      });

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const uuid = params.get('bcat_uuid');
        this.bcatUuid = uuid && uuid !== 'new' ? uuid : null;
        if (this.bcatUuid && this.selectedCompany?.cmp_uuid) {
          this.loadItem(this.selectedCompany.cmp_uuid, this.bcatUuid);
        } else if (!this.bcatUuid) {
          this.formModel = this.createEmptyForm();
        }
      });
  }

  public saveItem(): void {
    if (!this.selectedCompany?.cmp_uuid || this.isSaving) {
      return;
    }
    if (!this.formModel.bcat_cod?.trim() || !this.formModel.bcat_name?.trim()) {
      Swal.fire('Atención', 'Código y Nombre son obligatorios.', 'warning');
      return;
    }

    this.isSaving = true;
    const payload: Partial<BudgetCatalogItem> = {
      ...this.formModel,
      cmp_uuid: this.selectedCompany.cmp_uuid,
      bcat_billingfactor: Number(this.formModel.bcat_billingfactor) || 1,
      bcat_unitprice: Number(this.formModel.bcat_unitprice) || 0,
      bcat_costprice: Number(this.formModel.bcat_costprice) || 0
    };

    const request$ =
      this.isEditing && this.bcatUuid
        ? this.catalogService.updateCatalogItem(
            this.selectedCompany.cmp_uuid,
            this.bcatUuid,
            payload
          )
        : this.catalogService.createCatalogItem(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/admin/user/budget-catalog']);
      },
      error: (err) => {
        this.isSaving = false;
        Swal.fire(
          'Error',
          err?.error?.message || 'No se pudo guardar el ítem.',
          'error'
        );
      }
    });
  }

  private loadItem(cmp_uuid: string, bcat_uuid: string): void {
    this.isLoading = true;
    this.catalogService
      .getCatalogItemById(cmp_uuid, bcat_uuid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res?.data) {
            this.formModel = { ...res.data };
          }
        },
        error: (err) => {
          this.isLoading = false;
          Swal.fire(
            'Error',
            err?.error?.message || 'No se pudo cargar el ítem.',
            'error'
          );
          this.router.navigate(['/admin/user/budget-catalog']);
        }
      });
  }

  private createEmptyForm(): Partial<BudgetCatalogItem> {
    return {
      bcat_cod: '',
      bcat_name: '',
      bcat_detail: '',
      bcat_category: 'MATERIAL' as BudgetItemCategory,
      bcat_unit: 'u',
      bcat_billingfactor: 1,
      bcat_unitprice: 0,
      bcat_costprice: 0,
      bcat_calculatorkey: 'generic',
      bcat_active: true
    };
  }
}
