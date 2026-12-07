import { Injectable } from '@angular/core';
import {
  BudgetCatalogItem,
  BudgetItem,
  BudgetMetadata
} from '../../../../core/interfaces/budget';
import { BudgetCalculatorStrategy } from './budget-calculator.strategy';

@Injectable({
  providedIn: 'root'
})
export class GenericCalculatorStrategy implements BudgetCalculatorStrategy {
  public readonly key = 'generic';
  public readonly label = 'Presupuesto Genérico';
  public readonly icon = 'file-text';
  public readonly hasVisualAnnex = false;

  public defaultMetadata(): BudgetMetadata {
    return { schemaVersion: 1 };
  }

  public calculateItems(
    _metadata: BudgetMetadata,
    _catalogItems: BudgetCatalogItem[]
  ): BudgetItem[] {
    return [];
  }
}
