import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ServiceRequestsComponent } from './service-requests.component';
import { ServiceRequest } from '../../models/service-request.model';

describe('ServiceRequestsComponent', () => {
  let fixture: ComponentFixture<ServiceRequestsComponent>;
  let httpTestingController: HttpTestingController;

  const request: ServiceRequest = {
    id: 1,
    requestId: 'SR-2026-001',
    title: 'Network issue',
    category: 'Network',
    priority: 'High',
    status: 'Open',
    assignedTo: 'Support',
    requestedBy: 'Employee',
    createdAt: '2026-11-30',
    description: 'Network connection is unavailable'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceRequestsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceRequestsComponent);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads requests when rendered as a standalone route', () => {
    fixture.detectChanges();

    const requestLoad = httpTestingController.expectOne('http://localhost:3000/api/service-requests');
    expect(requestLoad.request.method).toBe('GET');
    requestLoad.flush({ success: true, data: [request] });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(request.requestId);
  });

  it('uses the requests supplied by the dashboard without fetching again', () => {
    fixture.componentRef.setInput('serviceRequests', [request]);
    fixture.detectChanges();

    httpTestingController.expectNone('http://localhost:3000/api/service-requests');
    expect(fixture.nativeElement.textContent).toContain(request.requestId);
  });
});
