import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourcesModulesComponent } from './resources-modules.component';

describe('ResourcesModulesComponent', () => {
  let component: ResourcesModulesComponent;
  let fixture: ComponentFixture<ResourcesModulesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResourcesModulesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourcesModulesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
