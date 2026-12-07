import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PvcCalculatorPanelComponent } from './pvc-calculator-panel.component';

describe('PvcCalculatorPanelComponent', () => {
  let component: PvcCalculatorPanelComponent;
  let fixture: ComponentFixture<PvcCalculatorPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PvcCalculatorPanelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PvcCalculatorPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
