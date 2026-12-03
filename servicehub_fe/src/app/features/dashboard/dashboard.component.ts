import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceRequests } from '../../services/service-requests';
import { Categories } from '../../services/categories';
import { NewServiceRequest, ServiceRequest, UpdateServiceRequest } from '../../models/service-request.model';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ServiceRequestsComponent } from '../service-requests/service-requests.component';
import { Availability } from '../../services/availability';
// Team Member Model
interface TeamMember {
  initials: string;
  name: string;
  role: string;
  availability: string;
  avatarClass: string;
}

// Category Model
interface RequestCategory {
  name: string;
  percentage: number;
  cssClass: string;
}
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, RouterModule, ReactiveFormsModule, ServiceRequestsComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private fb = inject(FormBuilder);

  serviceRequestForm: FormGroup = this.fb.group({
    id: [0],
    requestId: ['', Validators.required],
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    category: ['', Validators.required],
    priority: ['Medium', Validators.required],
    status: ['Open', Validators.required],
    assignedTo: [''],
    requestedBy: ['', Validators.required],
    createdAt: [new Date().toISOString().split('T')[0]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });

  categories = ['Hardware', 'Software', 'Network', 'Email', 'Access Management', 'Other'];

  priorities = ['Low', 'Medium', 'High', 'Critical'];

  statuses = ['Open', 'In Progress', 'Waiting', 'Resolved'];
  updateError = signal('');
  createError = signal('');
  actionError = signal('');
  // 1. Dashboard information
  pageTitle = signal('Dashboard');

  count = signal(0);

  pageDescription = signal(
    "Here is what's happening with your service requests today."
  );

  footerText = signal(
    'ServiceHub Training Project · Angular 21 Signals'
  );

  // 2. Dashboard summary
  // openRequests = signal(0);
  openRequests = computed(() =>
    this.serviceRequests().filter((request: ServiceRequest) => request.status === 'Open').length
  );
  // inProgressRequests = signal(12);
  inProgressRequests = computed(() =>
    this.serviceRequests().filter((request: ServiceRequest) => request.status === 'In Progress').length
  );
  // resolvedRequests = signal(86);
  resolvedRequests = computed(() =>
    this.serviceRequests().filter((request: ServiceRequest) => request.status === 'Resolved').length
  );
  // highPriorityRequests = signal(5);
  highPriorityRequests = computed(() =>
    this.serviceRequests().filter((request: ServiceRequest) => request.priority === 'High').length
  );

  // 3. Search and status filter
  searchText = signal('');
  selectedStatus = signal('All');

  // 4. Service requests
  serviceRequests = signal<ServiceRequest[]>([]);
  // serviceRequests: ServiceRequest[] = [];

  // 5. Category statistics
  requestCategories = signal<RequestCategory[]>([]);

  // 6. Team availability
  teamMembers = signal<TeamMember[]>([]);
  requestId = '';

  constructor(private serviceRequestService: ServiceRequests,
    private categoryService: Categories,
    private availabilityService: Availability,
    private route: ActivatedRoute) {
  }

  ngOnInit(): void {
    this.serviceRequestService.getServiceRequest().subscribe({
      next: (requests: ServiceRequest[]) => {
        this.serviceRequests.set(requests);

        // Arriving from the standalone Service Requests page with ?edit=<id>:
        // open that request straight in the update modal.
        const editId = Number(this.route.snapshot.queryParamMap.get('edit'));
        if (Number.isInteger(editId) && editId > 0) {
          const target = requests.find((request: ServiceRequest) => request.id === editId);
          if (target) {
            this.updateRequest(target);
            this.openModal('UpdateRequestModal');
          }
        }
      },
      error: (error: unknown) => console.error('Unable to load service requests:', error)
    });

    this.categoryService.getCategories().subscribe({
      next: (categories: RequestCategory[]) => this.requestCategories.set(categories),
      error: (error: unknown) => console.error('Unable to load request categories:', error)
    });

    this.availabilityService.getAvailability().subscribe({
      next: (members: TeamMember[]) => this.teamMembers.set(members),
      error: (error: unknown) => console.error('Unable to load team availability:', error)
    });

    // this.serviceRequestService.getDummyData().subscribe(res =>{
    //   console.log(res);
    // })
    //  this.serviceRequests.set(this.serviceRequestService.getServiceRequest())
    // this.serviceRequests = this.serviceRequestService.getServiceRequest();
    // this.requestCategories.set(this.categoryService.getCategories())
  }

  // 7. Computed signal: filtered requests
  filteredRequests = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const status = this.selectedStatus();

    return this.serviceRequests().filter((request: ServiceRequest) => {
      const matchesSearch = [
        request.requestId,
        request.title,
        request.category,
        request.assignedTo
      ].some(value => value.toLowerCase().includes(search));
      const matchesStatus = status === 'All' || request.status === status;

      return matchesSearch && matchesStatus;
    });
  });

  // 8. Event handler: Create Request
  createRequest(): void {
    const year = new Date().getFullYear();
    const prefix = `SR-${year}-`;
    const highestSequence = this.serviceRequests().reduce((highest: number, request: ServiceRequest) => {
      if (!request.requestId.startsWith(prefix)) {
        return highest;
      }

      const sequence = Number(request.requestId.slice(prefix.length));
      return Number.isInteger(sequence) ? Math.max(highest, sequence) : highest;
    }, 0);

    this.requestId = `${prefix}${String(highestSequence + 1).padStart(3, '0')}`;
    this.serviceRequestForm.patchValue({ requestId: this.requestId });
  }

  // 9. Event handler: View all requests
  viewAllRequests(): void {
    alert('View All Service Requests clicked!');
  }

  // 10. Event handler: Search
  onSearchChange(value: string): void {
    this.searchText.set(value);
  }

  // 11. Event handler: Status filter
  onStatusChange(value: string): void {
    this.selectedStatus.set(value);
  }

  // 12. Clear filters
  clearFilters(): void {
    this.searchText.set('');
    this.selectedStatus.set('All');
  }

  // 13. Dynamic priority CSS class
  getPriorityClass(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'high';
      case 'medium':
        return 'medium';
      case 'low':
        return 'low';
      default:
        return '';
    }
  }

  // 14. Dynamic status CSS class
  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'in progress':
        return 'in-progress';
      case 'open':
        return 'open';
      case 'resolved':
        return 'resolved';
      case 'waiting':
        return 'waiting';
      default:
        return '';
    }
  }

  increment() {
    this.count.update((val: number) => val + 1);
  }

  get f() {
    return this.serviceRequestForm.controls;
  }

  onReset(): void {
    this.serviceRequestForm.reset({
      id: 0,
      requestId: this.requestId,
      priority: 'Medium',
      status: 'Open',
      assignedTo: '',
      createdAt: new Date().toISOString().split('T')[0]
    });
  }
  updateRequest(request: ServiceRequest): void {
    this.updateError.set('');
    this.serviceRequestForm.setValue(
      {
        id: request.id,
        requestId: request.requestId,
        title: request.title,
        priority: request.priority,
        status: request.status,
        assignedTo: request.assignedTo,
        createdAt: request.createdAt,
        requestedBy: request.requestedBy,
        category: request.category,
        description: request.description
      });
  }
  // Bootstrap is loaded from the CDN in index.html, so it is used through
  // the window global instead of an import.
  private openModal(elementId: string): void {
    const element = document.getElementById(elementId);
    const bootstrap = (window as unknown as { bootstrap?: any }).bootstrap;
    if (element && bootstrap?.Modal) {
      bootstrap.Modal.getOrCreateInstance(element).show();
    }
  }

  private closeModal(elementId: string): void {
    const element = document.getElementById(elementId);
    const bootstrap = (window as unknown as { bootstrap?: any }).bootstrap;
    if (element && bootstrap?.Modal) {
      bootstrap.Modal.getOrCreateInstance(element).hide();
    }
  }

  onUpdateRequest(): void {
    this.updateError.set('');
    if (this.serviceRequestForm.invalid) {
      this.serviceRequestForm.markAllAsTouched();
      return;
    }
    const formValue = this.serviceRequestForm.getRawValue();
    const updatedRequest: UpdateServiceRequest = {
      title: formValue.title,
      description: formValue.description,
      category: formValue.category,
      priority: formValue.priority,
      status: formValue.status,
      requestedBy: formValue.requestedBy,
      assignedTo: formValue.assignedTo,
      createdAt: formValue.createdAt
    };
    this.serviceRequestService.updateServiceRequest(formValue.id, updatedRequest).subscribe({
      next: (updatedRequest: ServiceRequest) => {
        const updatedRequests = this.serviceRequests().map(request =>
          request.id === updatedRequest.id ? updatedRequest : request
        );
        this.serviceRequests.set(updatedRequests);
        this.onReset();
        this.closeModal('UpdateRequestModal');
      },
      error: (error: unknown)=> {
        console.error('Unable to update service request:', error);
        this.updateError.set('Unable to update the service request. Please try again.');
      }
    });
  }
  onSubmit(): void {
    this.createError.set('');
    if (this.serviceRequestForm.invalid) {
      this.serviceRequestForm.markAllAsTouched();
      return;
    }

    const formValue = this.serviceRequestForm.getRawValue();
    const request: NewServiceRequest = {
      title: formValue.title,
      description: formValue.description,
      category: formValue.category,
      priority: formValue.priority,
      requestedBy: formValue.requestedBy,
      assignedTo: formValue.assignedTo
    };

    this.serviceRequestService.createServiceRequest(request).subscribe({
      next: (createdRequest: ServiceRequest) => {
        this.serviceRequests.update(requests => [...requests, createdRequest]);
        this.onReset();
        this.closeModal('createRequestModal');
      },
      error: (error: unknown) => {
        console.error('Unable to create service request:', error);
        this.createError.set((error as { error?: { message?: string } }).error?.message || 'Unable to create the service request. Please try again.');
      }
    });
  }

  deleteRequest(id: number): void {
    this.actionError.set('');
    this.serviceRequestService.deleteServiceRequest(id).subscribe({
      next: () => {
        this.serviceRequests.update((requests: ServiceRequest[]) => requests.filter(request => request.id !== id));
      },
      error: (error: unknown) => {
        console.error('Unable to delete service request:', error);
        this.actionError.set('Unable to delete the service request. Please try again.');
      }
    });
  }
}