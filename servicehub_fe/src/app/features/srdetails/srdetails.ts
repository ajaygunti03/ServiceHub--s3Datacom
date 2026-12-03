import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY } from 'rxjs';
import { catchError, finalize, switchMap, tap } from 'rxjs';
import { ServiceRequest } from '../../models/service-request.model';
import { ServiceRequests } from '../../services/service-requests';

@Component({
  selector: 'app-srdetails',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './srdetails.html',
  styleUrl: './srdetails.css'
})
export class SRDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly serviceRequests = inject(ServiceRequests);

  request = signal<ServiceRequest | null>(null);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => {
        this.request.set(null);
        this.error.set('');
        this.loading.set(true);

        const id = Number(params.get('id'));
        if (!Number.isSafeInteger(id) || id <= 0) {
          this.error.set('Invalid service request ID.');
          this.loading.set(false);
          return EMPTY;
        }

        return this.serviceRequests.getRequestById(id).pipe(
          tap(request => this.request.set(request)),
          catchError((error: unknown) => {
            if (error instanceof HttpErrorResponse && error.status === 404) {
              return EMPTY;
            }
            this.error.set('Unable to load this service request. Please try again later.');
            return EMPTY;
          }),
          finalize(() => this.loading.set(false))
        );
      })
    ).subscribe();
  }

  statusClass(status: ServiceRequest['status']): string {
    return status.toLowerCase().replaceAll(' ', '-');
  }

  priorityClass(priority: ServiceRequest['priority']): string {
    return priority.toLowerCase();
  }
}