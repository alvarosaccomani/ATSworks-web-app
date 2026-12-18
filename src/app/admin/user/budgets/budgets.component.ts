import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SharedDataService } from '../../../core/services/shared-data.service';
import { BudgetsService } from '../../../core/services/budgets.service';
import { Budget, BudgetStatus } from '../../../core/interfaces/budget';
import { formatCurrencyARS } from '../../../core/utils/budget-math.util';

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    HeaderComponent,
    PaginationComponent
  ],
  templateUrl: './budgets.component.html',
  styleUrl: './budgets.component.scss',
})
export class BudgetsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly sharedDataService = inject(SharedDataService);
  private readonly budgetsService = inject(BudgetsService);
  private readonly router = inject(Router);

  public headerConfig: any = {
    title: "LISTADO DE PRESUPUESTOS",
    description: "Listado de Presupuestos.",
    icon: "fas fa-clipboard-list fa-fw"
  };


  public selectedCompany: any = null;
  public budgets: Budget[] = [];
  public isLoading = false;

  public searchText = '';
  public statusFilter = '';
  public page = 1;
  public perPage = 15;
  public numElements = 0;

  public get totalPages(): number {
    return Math.max(1, Math.ceil(this.numElements / this.perPage));
  }

  public ngOnInit(): void {
    this.sharedDataService.selectedCompany$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((company) => {
        this.selectedCompany = company;
        if (company?.cmp_uuid) {
          this.loadBudgets();
        }
      });
  }

  public loadBudgets(): void {
    if (!this.selectedCompany?.cmp_uuid) {
      return;
    }
    this.isLoading = true;
    this.budgetsService
      .getBudgets(
        this.selectedCompany.cmp_uuid,
        {
          search: this.searchText || undefined,
          status: this.statusFilter || undefined
        },
        this.page,
        this.perPage
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.budgets = res?.data || [];
          this.numElements = res?.totalItems ?? this.budgets.length;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
  }

  public onSearch(): void {
    this.page = 1;
    this.loadBudgets();
  }

  public onPageChange(newPage: number): void {
    this.page = newPage;
    this.loadBudgets();
  }

  public editBudget(budget: Budget): void {
    if (budget.bud_uuid) {
      this.router.navigate(['/admin/user/budget', budget.bud_uuid]);
    }
  }

  public printBudget(budget: Budget): void {
    if (budget.bud_uuid) {
      this.router.navigate(['/admin/user/budget', budget.bud_uuid], {
        queryParams: { print: '1' }
      });
    }
  }

  public convertToWork(budget: Budget): void {
    if (!this.selectedCompany?.cmp_uuid || !budget.bud_uuid) {
      return;
    }
    Swal.fire({
      title: '¿Convertir a Orden de Trabajo?',
      text: `Se creará una OT a partir del presupuesto ${budget.bud_number || ''}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Convertir',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.budgetsService
          .convertToWork(this.selectedCompany.cmp_uuid, budget.bud_uuid!)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              Swal.fire('Listo', 'Orden de Trabajo creada correctamente.', 'success');
              this.loadBudgets();
            },
            error: (err) => {
              Swal.fire('Error', err?.error?.message || 'No se pudo convertir a OT.', 'error');
            }
          });
      }
    });
  }

  public deleteBudget(budget: Budget): void {
    if (!this.selectedCompany?.cmp_uuid || !budget.bud_uuid) {
      return;
    }
    Swal.fire({
      title: '¿Eliminar presupuesto?',
      text: `Se eliminará "${budget.bud_number || budget.bud_title}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.budgetsService
          .deleteBudget(this.selectedCompany.cmp_uuid, budget.bud_uuid!)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => this.loadBudgets(),
            error: (err) => {
              Swal.fire('Error', err?.error?.message || 'No se pudo eliminar.', 'error');
            }
          });
      }
    });
  }

  public readonly statusOptions: BudgetStatus[] = [
    'DRAFT',
    'SENT',
    'APPROVED',
    'REJECTED'
  ];

  public onStatusChange(budget: Budget, newStatus: BudgetStatus): void {
    if (!this.selectedCompany?.cmp_uuid || !budget.bud_uuid || budget.bud_status === newStatus) {
      return;
    }
    const previousStatus = budget.bud_status;
    budget.bud_status = newStatus;

    this.budgetsService
      .updateBudgetStatus(this.selectedCompany.cmp_uuid, budget.bud_uuid, newStatus)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (err) => {
          budget.bud_status = previousStatus;
          Swal.fire('Error', err?.error?.message || 'No se pudo actualizar el estado.', 'error');
        }
      });
  }

  public formatCurrency(value: number): string {
    return formatCurrencyARS(value);
  }
}
