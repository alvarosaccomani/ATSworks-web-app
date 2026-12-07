import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PvcBlueprintSvgComponent } from './pvc-blueprint-svg.component';

describe('PvcBlueprintSvgComponent', () => {
  let component: PvcBlueprintSvgComponent;
  let fixture: ComponentFixture<PvcBlueprintSvgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PvcBlueprintSvgComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PvcBlueprintSvgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
