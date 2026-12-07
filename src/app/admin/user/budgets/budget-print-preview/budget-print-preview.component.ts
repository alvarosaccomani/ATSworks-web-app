import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Budget } from '../../../../core/interfaces/budget';
import { formatCurrencyARS } from '../../../../core/utils/budget-math.util';

@Component({
  selector: 'app-budget-print-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './budget-print-preview.component.html',
  styleUrl: './budget-print-preview.component.scss',
})
export class BudgetPrintPreviewComponent {
  @Input() public budget: Budget | null = null;
  @Input() public company: any = null;
  @Input() public hasVisualAnnex = false;
  @Input() public calcSpecs: any = null;

  @Output() public closed = new EventEmitter<void>();

  public includeAnnex = true;

  public get remainingBalance(): number {
    if (this.budget?.bud_balance !== undefined && this.budget?.bud_balance !== null) {
      return Math.max(0, this.budget.bud_balance);
    }
    return Math.max(0, (this.budget?.bud_total || 0) - (this.budget?.bud_deposit || 0));
  }

  public formatCurrency(value: number): string {
    return formatCurrencyARS(value);
  }

  public onToggleAnnex(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.includeAnnex = input.checked;
  }

  public triggerPrint(): void {
    window.print();
  }

  public onClose(): void {
    this.closed.emit();
  }
}
