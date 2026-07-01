import { TestBed } from '@angular/core/testing';

import { MetricsTypesService } from './metrics-types.service';

describe('MetricsTypesService', () => {
  let service: MetricsTypesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MetricsTypesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
