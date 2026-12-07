import { Injectable } from '@angular/core';
import {
  BudgetCalculatorKey,
  BudgetCatalogItem,
  BudgetItem,
  BudgetMetadata
} from '../../../../../core/interfaces/budget';
import { BudgetCalculatorStrategy } from '../budget-calculator.strategy';
import {
  PvcCeilingMetadata,
  buildPvcBudgetItems,
  createDefaultPvcMetadata
} from './pvc-calculator.util';

@Injectable({
  providedIn: 'root'
})
export class PvcCeilingCalculatorStrategy implements BudgetCalculatorStrategy {
  public readonly key: BudgetCalculatorKey = 'pvc_ceiling';
  public readonly label = 'Cielorraso PVC (Venta + Instalación)';
  public readonly icon = 'bi-grid-3x3-gap';
  public readonly hasVisualAnnex = true;

  public defaultMetadata(): PvcCeilingMetadata {
    return createDefaultPvcMetadata();
  }

  public calculateItems(
    metadata: BudgetMetadata,
    catalogItems: BudgetCatalogItem[]
  ): BudgetItem[] {
    const merged: PvcCeilingMetadata = {
      ...createDefaultPvcMetadata(),
      ...(metadata as Partial<PvcCeilingMetadata>),
      schemaVersion: 1
    };
    return buildPvcBudgetItems(merged, catalogItems);
  }
}
