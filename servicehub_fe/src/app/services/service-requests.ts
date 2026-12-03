import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { NewServiceRequest, ServiceRequest, UpdateServiceRequest } from '../models/service-request.model';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class ServiceRequests {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/service-requests';

  getServiceRequest(): Observable<ServiceRequest[]> {
    return this.http.get<ApiResponse<ServiceRequest[]>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  getServiceRequestById(id: number): Observable<ServiceRequest> {
    return this.http.get<ApiResponse<ServiceRequest>>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data)
    );
  }

  getRequestById(id: number): Observable<ServiceRequest> {
    return this.getServiceRequestById(id);
  }

  createServiceRequest(request: NewServiceRequest): Observable<ServiceRequest> {
    return this.http.post<ApiResponse<ServiceRequest>>(this.apiUrl, request).pipe(
      map(response => response.data)
    );
  }
  updateServiceRequest(id: number, request: UpdateServiceRequest): Observable<ServiceRequest> {
    return this.http.put<ApiResponse<ServiceRequest>>(`${this.apiUrl}/${id}`, request).pipe(
      map(response => response.data)
    );
  }
  deleteServiceRequest(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data)
    );
  }
}
