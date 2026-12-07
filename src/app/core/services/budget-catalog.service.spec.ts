import { TestBed } from '@angular/core/testing';

import { BudgetCatalogService } from './budget-catalog.service';

describe('BudgetCatalogService', () => {
  let service: BudgetCatalogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BudgetCatalogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
