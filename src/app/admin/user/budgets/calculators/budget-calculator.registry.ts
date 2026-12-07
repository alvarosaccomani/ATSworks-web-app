import { Injectable } from '@angular/core';
import { BudgetCalculatorKey } from '../../../../core/interfaces/budget';
import { BudgetCalculatorStrategy } from './budget-calculator.strategy';
import { GenericCalculatorStrategy } from './generic-calculator.strategy';
import { PvcCeilingCalculatorStrategy } from './pvc-ceiling/pvc-ceiling-calculator.strategy';

@Injectable({
  providedIn: 'root'
})
export class BudgetCalculatorRegistry {
  private readonly strategies = new Map<BudgetCalculatorKey, BudgetCalculatorStrategy>();

  constructor(
    private readonly genericStrategy: GenericCalculatorStrategy,
    private readonly pvcCeilingStrategy: PvcCeilingCalculatorStrategy
  ) {
    this.register(this.genericStrategy);
    this.register(this.pvcCeilingStrategy);
  }

  public register(strategy: BudgetCalculatorStrategy): void {
    this.strategies.set(strategy.key, strategy);
  }

  public get(key?: BudgetCalculatorKey | null): BudgetCalculatorStrategy {
    if (key && this.strategies.has(key)) {
      return this.strategies.get(key)!;
    }
    return this.genericStrategy;
  }

  public getAll(): BudgetCalculatorStrategy[] {
    return Array.from(this.strategies.values());
  }
}
