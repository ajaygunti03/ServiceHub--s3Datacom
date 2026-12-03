import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { Availability } from './availability';

describe('Availability', () => {
  let service: Availability;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(Availability);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
