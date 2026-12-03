import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { ServiceRequests } from './service-requests';

describe('ServiceRequests', () => {
  let service: ServiceRequests;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(ServiceRequests);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
