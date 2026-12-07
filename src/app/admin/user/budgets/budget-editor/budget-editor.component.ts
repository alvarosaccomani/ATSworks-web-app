import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { SharedDataService } from '../../../../core/services/shared-data.service';
import { CustomersService } from '../../../../core/services/customers.service';
import { BudgetCatalogService } from '../../../../core/services/budget-catalog.service';
import { BudgetsService } from '../../../../core/services/budgets.service';
import { CustomerInterface } from '../../../../core/interfaces/customer';
import { AddressInterface } from '../../../../core/interfaces/address';
import {
  Budget,
  BudgetCatalogItem,
  BudgetItem
} from '../../../../core/interfaces/budget';
import {
  calculateBudgetItemSubtotal,
  calculateBudgetTotals,
  formatCurrencyARS,
  roundCents
} from '../../../../core/utils/budget-math.util';
import { BudgetCalculatorRegistry } from '../calculators/budget-calculator.registry';
import { BudgetPrintPreviewComponent } from '../budget-print-preview/budget-print-preview.component';

@Component({
  selector: 'app-budget-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    HeaderComponent,
    BudgetPrintPreviewComponent
  ],
  templateUrl: './budget-editor.component.html',
  styleUrl: './budget-editor.component.scss',
})
export class BudgetEditorComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sharedDataService = inject(SharedDataService);
  private readonly customersService = inject(CustomersService);
  private readonly catalogService = inject(BudgetCatalogService);
  private readonly budgetsService = inject(BudgetsService);
  private readonly calculatorRegistry = inject(BudgetCalculatorRegistry);

  public selectedCompany: any = null;
  public customers: CustomerInterface[] = [];
  public selectedCustomerAddresses: AddressInterface[] = [];
  public catalogItems: BudgetCatalogItem[] = [];
  public selectedCatalogUuid = '';

  public isEditMode = false;
  public isEventualCustomer = false;
  public isSaving = false;
  public showPrintPreview = false;

  public items: BudgetItem[] = [];
  public budget: Budget = this.createEmptyBudget();

  public get previewBudget(): Budget {
    return {
      ...this.budget,
      items: this.items
    };
  }

  public ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((q) => {
        if (q.get('print') === '1') {
          this.showPrintPreview = true;
        }
      });

    this.sharedDataService.selectedCompany$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((company) => {
        this.selectedCompany = company;
        if (company?.cmp_uuid) {
          this.budget.cmp_uuid = company.cmp_uuid;
          this.loadCustomers(company.cmp_uuid);
          this.loadCatalog(company.cmp_uuid);

          const budUuid = this.route.snapshot.paramMap.get('bud_uuid');
          if (budUuid) {
            this.isEditMode = true;
            this.loadBudget(company.cmp_uuid, budUuid);
          }
        }
      });
  }

  private loadCustomers(cmp_uuid: string): void {
    this.customersService
      .getCustomers(cmp_uuid, undefined, undefined, undefined, 1, 200)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.customers = res?.data || [];
          this.syncCustomerAddresses();
        }
      });
  }

  private loadCatalog(cmp_uuid: string): void {
    this.catalogService
      .getCatalogItems(cmp_uuid, undefined, undefined, 1, 200)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.catalogItems = (res?.data || []).filter((c) => c.bcat_active);
        }
      });
  }

  private loadBudget(cmp_uuid: string, bud_uuid: string): void {
    this.budgetsService
      .getBudgetById(cmp_uuid, bud_uuid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          if (res?.data) {
            this.budget = {
              ...res.data,
              bud_date: res.data.bud_date ? String(res.data.bud_date).slice(0, 10) : '',
              bud_validuntil: res.data.bud_validuntil ? String(res.data.bud_validuntil).slice(0, 10) : null
            };
            this.items = (res.data.items || []).map((item, idx) => ({
              ...item,
              budi_order: item.budi_order ?? idx + 1
            }));
            this.isEventualCustomer = !this.budget.cus_uuid;
            this.syncCustomerAddresses();
            this.recalculateTotals();
          }
        }
      });
  }

  public onToggleEventual(): void {
    if (this.isEventualCustomer) {
      this.budget.cus_uuid = null;
      this.budget.adr_uuid = null;
      this.selectedCustomerAddresses = [];
    }
  }

  public onCustomerSelected(): void {
    const customer = this.customers.find((c) => c.cus_uuid === this.budget.cus_uuid);
    if (customer) {
      this.budget.bud_customername = customer.cus_fullname || '';
      this.budget.bud_customercontact = customer.cus_phone || customer.cus_email || '';
      this.selectedCustomerAddresses = customer.addresses || [];
      this.budget.adr_uuid = this.selectedCustomerAddresses[0]?.adr_uuid || null;
    } else {
      this.selectedCustomerAddresses = [];
      this.budget.adr_uuid = null;
    }
  }

  private syncCustomerAddresses(): void {
    if (!this.budget.cus_uuid) {
      this.selectedCustomerAddresses = [];
      return;
    }
    const customer = this.customers.find((c) => c.cus_uuid === this.budget.cus_uuid);
    this.selectedCustomerAddresses = customer?.addresses || [];
  }

  public addFromCatalog(): void {
    const cat = this.catalogItems.find((c) => c.bcat_uuid === this.selectedCatalogUuid);
    if (!cat) {
      return;
    }
    const subtotal = calculateBudgetItemSubtotal(1, cat.bcat_billingfactor, cat.bcat_unitprice);
    this.items.push({
      bcat_uuid: cat.bcat_uuid,
      budi_name: cat.bcat_name,
      budi_detail: cat.bcat_detail,
      budi_category: cat.bcat_category,
      budi_quantity: 1,
      budi_unit: cat.bcat_unit,
      budi_billingfactor: cat.bcat_billingfactor,
      budi_unitprice: cat.bcat_unitprice,
      budi_subtotal: subtotal,
      budi_highlight: 'none',
      budi_order: this.items.length + 1
    });
    this.selectedCatalogUuid = '';
    this.recalculateTotals();
  }

  public addCustomItem(): void {
    this.items.push({
      bcat_uuid: null,
      budi_name: '',
      budi_detail: '',
      budi_category: 'MATERIAL',
      budi_quantity: 1,
      budi_unit: 'u',
      budi_billingfactor: 1,
      budi_unitprice: 0,
      budi_subtotal: 0,
      budi_highlight: 'none',
      budi_order: this.items.length + 1
    });
    this.recalculateTotals();
  }

  public removeItem(index: number): void {
    this.items.splice(index, 1);
    this.items.forEach((item, idx) => {
      item.budi_order = idx + 1;
    });
    this.recalculateTotals();
  }

  public recalculateItem(index: number): void {
    const item = this.items[index];
    if (!item) {
      return;
    }
    item.budi_subtotal = calculateBudgetItemSubtotal(
      item.budi_quantity,
      item.budi_billingfactor,
      item.budi_unitprice
    );
    this.recalculateTotals();
  }

  public setDepositPercent(percent: number): void {
    this.budget.bud_deposit = roundCents((this.budget.bud_total * percent) / 100);
    this.recalculateTotals();
  }

  public recalculateTotals(): void {
    const totals = calculateBudgetTotals(this.items, this.budget.bud_deposit);
    this.budget.bud_total = totals.total;
    this.budget.bud_deposit = totals.deposit;
    this.budget.bud_balance = totals.balance;
  }

  public saveBudget(): void {
    if (!this.selectedCompany?.cmp_uuid) {
      return;
    }
    if (!this.budget.bud_customername?.trim()) {
      Swal.fire('Atención', 'El nombre del cliente es obligatorio.', 'warning');
      return;
    }

    this.recalculateTotals();
    this.isSaving = true;

    const payload: Partial<Budget> = {
      ...this.budget,
      cmp_uuid: this.selectedCompany.cmp_uuid,
      items: this.items
    };

    const request$ =
      this.isEditMode && this.budget.bud_uuid
        ? this.budgetsService.updateBudget(
            this.selectedCompany.cmp_uuid,
            this.budget.bud_uuid,
            payload
          )
        : this.budgetsService.createBudget(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        this.isSaving = false;
        Swal.fire('Guardado', 'Presupuesto guardado correctamente.', 'success');
        if (!this.isEditMode && res?.data?.bud_uuid) {
          this.router.navigate(['/admin/user/budget', res.data.bud_uuid]);
        }
      },
      error: (err) => {
        this.isSaving = false;
        Swal.fire('Error', err?.error?.message || 'No se pudo guardar el presupuesto.', 'error');
      }
    });
  }

  public copyWhatsAppSummary(): void {
    const lines: string[] = [
      `*${this.budget.bud_type} ${this.budget.bud_number || ''}*`,
      `Cliente: ${this.budget.bud_customername}`,
      this.budget.bud_title ? `Ref: ${this.budget.bud_title}` : '',
      '',
      '*Detalle:*',
      ...this.items.map(
        (i) => `• ${i.budi_quantity} ${i.budi_unit} ${i.budi_name}: ${formatCurrencyARS(i.budi_subtotal)}`
      ),
      '',
      `*Total: ${formatCurrencyARS(this.budget.bud_total)}*`
    ];
    if (this.budget.bud_deposit > 0) {
      lines.push(`Seña: ${formatCurrencyARS(this.budget.bud_deposit)}`);
      lines.push(`Saldo: ${formatCurrencyARS(this.budget.bud_balance)}`);
    }
    const text = lines.filter((l) => l !== '').join('\n');
    navigator.clipboard?.writeText(text).then(() => {
      Swal.fire('Copiado', 'Resumen copiado al portapapeles para WhatsApp.', 'success');
    });
  }

  public openPrintPreview(): void {
    this.recalculateTotals();
    this.showPrintPreview = true;
  }

  public formatCurrency(value: number): string {
    return formatCurrencyARS(value);
  }

  private createEmptyBudget(): Budget {
    const strategy = this.calculatorRegistry.get('generic');
    const today = new Date().toISOString().slice(0, 10);
    return {
      cmp_uuid: '',
      bud_number: '',
      bud_type: 'PRESUPUESTO',
      bud_status: 'DRAFT',
      bud_title: '',
      bud_date: today,
      bud_validuntil: null,
      cus_uuid: null,
      adr_uuid: null,
      wrk_uuid: null,
      bud_customername: '',
      bud_customercontact: '',
      bud_notes: '',
      bud_calculatorkey: strategy.key,
      bud_metadata: strategy.defaultMetadata(),
      bud_total: 0,
      bud_deposit: 0,
      bud_balance: 0
    };
  }
}
