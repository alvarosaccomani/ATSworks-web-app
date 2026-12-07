import {
  BudgetCalculatorKey,
  BudgetCatalogItem,
  BudgetItem,
  BudgetMetadata
} from '../../../../core/interfaces/budget';

export interface BudgetCalculatorStrategy {
  readonly key: BudgetCalculatorKey;
  readonly label: string;
  readonly icon: string;
  readonly hasVisualAnnex: boolean;
  defaultMetadata(): BudgetMetadata;
  calculateItems(metadata: BudgetMetadata, catalogItems: BudgetCatalogItem[]): BudgetItem[];
}
