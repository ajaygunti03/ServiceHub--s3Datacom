import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { Categories } from './categories';

describe('Categories', () => {
  let service: Categories;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(Categories);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
