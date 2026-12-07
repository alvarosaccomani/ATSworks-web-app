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
import {
  BudgetCatalogItem,
  BudgetItemCategory
} from '../../../../core/interfaces/budget';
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

  public headerConfig: any = {
    title: "CATALOGO DE PRESUPUESTOS",
    description: "Listado de Items de Presupuestos.",
    icon: "fas fa-clipboard-list fa-fw"
  };

  public selectedCompany: any = null;
  public items: BudgetCatalogItem[] = [];
  public isLoading = false;
  public isSaving = false;

  public searchFilter = '';
  public calculatorKeyFilter = '';
  public page = 1;
  public perPage = 20;
  public numElements = 0;

  public get totalPages(): number {
    return Math.max(1, Math.ceil(this.numElements / this.perPage));
  }

  public isFormOpen = false;
  public editingItem: BudgetCatalogItem | null = null;
  public formModel: Partial<BudgetCatalogItem> = this.createEmptyForm();

  public ngOnInit(): void {
    this.sharedDataService.selectedCompany$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((company) => {
        this.selectedCompany = company;
        if (company?.cmp_uuid) {
          this.loadItems();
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

  public openNewForm(): void {
    this.editingItem = null;
    this.formModel = this.createEmptyForm();
    this.isFormOpen = true;
  }

  public openEditForm(item: BudgetCatalogItem): void {
    this.editingItem = item;
    this.formModel = { ...item };
    this.isFormOpen = true;
  }

  public closeForm(): void {
    this.isFormOpen = false;
    this.editingItem = null;
  }

  public saveItem(): void {
    if (!this.selectedCompany?.cmp_uuid) {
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
      bcat_unitprice: Number(this.formModel.bcat_unitprice) || 0
    };

    const request$ = this.editingItem?.bcat_uuid
      ? this.catalogService.updateCatalogItem(
          this.selectedCompany.cmp_uuid,
          this.editingItem.bcat_uuid,
          payload
        )
      : this.catalogService.createCatalogItem(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.isSaving = false;
        this.closeForm();
        this.loadItems();
      },
      error: (err) => {
        this.isSaving = false;
        Swal.fire('Error', err?.error?.message || 'No se pudo guardar el ítem.', 'error');
      }
    });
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

  private createEmptyForm(): Partial<BudgetCatalogItem> {
    return {
      bcat_cod: '',
      bcat_name: '',
      bcat_detail: '',
      bcat_category: 'MATERIAL' as BudgetItemCategory,
      bcat_unit: 'u',
      bcat_billingfactor: 1,
      bcat_unitprice: 0,
      bcat_calculatorkey: 'generic',
      bcat_active: true
    };
  }
}
