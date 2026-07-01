import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsTypesComponent } from './metrics-types.component';

describe('MetricsTypesComponent', () => {
  let component: MetricsTypesComponent;
  let fixture: ComponentFixture<MetricsTypesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsTypesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MetricsTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
