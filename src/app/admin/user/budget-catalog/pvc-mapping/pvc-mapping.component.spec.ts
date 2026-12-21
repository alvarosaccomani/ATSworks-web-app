import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PvcMappingComponent } from './pvc-mapping.component';

describe('PvcMappingComponent', () => {
  let component: PvcMappingComponent;
  let fixture: ComponentFixture<PvcMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PvcMappingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PvcMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
