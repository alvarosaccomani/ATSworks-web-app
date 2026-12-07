import { Component, Input } from '@angular/core';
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

  public formatCurrency(value: number): string {
    return formatCurrencyARS(value);
  }

  public triggerPrint(): void {
    window.print();
  }
}
