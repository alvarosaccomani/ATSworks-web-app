import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorksOrderComponent } from './works-order.component';

describe('WorksOrderComponent', () => {
  let component: WorksOrderComponent;
  let fixture: ComponentFixture<WorksOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorksOrderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorksOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
