import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BudgetPrintPreviewComponent } from './budget-print-preview.component';

describe('BudgetPrintPreviewComponent', () => {
  let component: BudgetPrintPreviewComponent;
  let fixture: ComponentFixture<BudgetPrintPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BudgetPrintPreviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BudgetPrintPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
