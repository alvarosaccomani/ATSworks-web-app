import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRolesCompanySettingsComponent } from './user-roles-company-settings.component';

describe('UserRolesCompanySettingsComponent', () => {
  let component: UserRolesCompanySettingsComponent;
  let fixture: ComponentFixture<UserRolesCompanySettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRolesCompanySettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRolesCompanySettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
