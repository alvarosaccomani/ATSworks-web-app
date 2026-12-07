import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BudgetCatalogComponent } from './budget-catalog.component';

describe('BudgetCatalogComponent', () => {
  let component: BudgetCatalogComponent;
  let fixture: ComponentFixture<BudgetCatalogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BudgetCatalogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BudgetCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
