import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AssetsService } from './assets';

describe('AssetsService', () => {
  let service: AssetsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(AssetsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
