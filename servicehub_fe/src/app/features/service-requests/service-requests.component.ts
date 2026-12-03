import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ServiceRequest } from '../../models/service-request.model';
import { ServiceRequests } from '../../services/service-requests';

@Component({
  selector: 'app-service-requests',
  standalone: true,
  templateUrl: './service-requests.component.html',
  styleUrl: './service-requests.component.css',
  imports: [CommonModule, RouterLink]
})
export class ServiceRequestsComponent implements OnInit {
  private readonly service = inject(ServiceRequests);
  private readonly router = inject(Router);

  // When a parent (Dashboard) passes the list in, this component is a pure
  // table: Edit/Delete are reported to the parent through the outputs below,
  // because the parent owns the update modal, the form and the list signal.
  // When no list is passed in (the standalone /service-requests page), the
  // component loads its own data and handles Delete itself; Edit hands the
  // request over to the Dashboard's update modal via a query parameter.
  readonly serviceRequests = input<ServiceRequest[] | undefined>();
  readonly editRequested = output<ServiceRequest>();
  readonly deleteRequested = output<number>();

  readonly loadedRequests = signal<ServiceRequest[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly requests = computed(() => this.serviceRequests() ?? this.loadedRequests());
  readonly standalone = computed(() => this.serviceRequests() === undefined);

  ngOnInit(): void {
    if (!this.standalone()) {
      this.loading.set(false);
      return;
    }

    this.service.getServiceRequest().subscribe({
      next: requests => {
        this.loadedRequests.set(requests);
        this.loading.set(false);
      },
      error: error => {
        console.error('Unable to load service requests:', error);
        this.error.set('Unable to load service requests. Please try again later.');
        this.loading.set(false);
      }
    });
  }

  priorityClass(priority: ServiceRequest['priority']): string {
    return priority.toLowerCase();
  }

  statusClass(status: ServiceRequest['status']): string {
    return status.toLowerCase().replaceAll(' ', '-');
  }

  onEdit(request: ServiceRequest): void {
    if (!this.standalone()) {
      this.editRequested.emit(request);
      return;
    }

    // Standalone page has no update modal of its own — open it on the Dashboard.
    this.router.navigate(['/dashboard'], { queryParams: { edit: request.id } });
  }

  onDelete(id: number): void {
    if (!this.standalone()) {
      this.deleteRequested.emit(id);
      return;
    }

    this.service.deleteServiceRequest(id).subscribe({
      next: () => {
        this.loadedRequests.update(requests => requests.filter(request => request.id !== id));
      },
      error: error => {
        console.error('Unable to delete service request:', error);
        this.error.set('Unable to delete the service request. Please try again.');
      }
    });
  }
}
