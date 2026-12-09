import { TestBed } from '@angular/core/testing';

import { CompanyMenusService } from './company-menus.service';

describe('CompanyMenusService', () => {
  let service: CompanyMenusService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyMenusService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
