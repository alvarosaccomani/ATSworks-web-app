import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourceModuleComponent } from './resource-module.component';

describe('ResourceModuleComponent', () => {
  let component: ResourceModuleComponent;
  let fixture: ComponentFixture<ResourceModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResourceModuleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourceModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
