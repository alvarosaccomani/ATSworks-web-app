import { TestBed } from '@angular/core/testing';

import { UserRolesCompanySettingsService } from './user-roles-company-settings.service';

describe('UserRolesCompanySettingsService', () => {
  let service: UserRolesCompanySettingsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserRolesCompanySettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
