import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { Project, ProjectActivity, ProjectTask, ServiceRequest, WorkflowStep } from '../../models/project.model';
import { ProjectService } from '../../services/project.service';


interface ProjectDraft {
  projectCode: string;
  name: string;
  description: string;
  manager: string;
  team: string;
  priority: Project['priority'];
  status: Project['status'];
  startDate: string;
  endDate: string;
  progress: number;
  image: string;
  workflow: WorkflowStep[];
  tasks: ProjectTask[];
  serviceRequests: ServiceRequest[];
  activityHistory: ProjectActivity[];
}

const emptyDraft = (): ProjectDraft => ({
  projectCode: '',
  name: '',
  description: '',
  manager: '',
  team: '',
  priority: 'Medium',
  status: 'Planned',
  startDate: '',
  endDate: '',
  progress: 0,
  image: '',
  workflow: [],
  tasks: [],
  serviceRequests: [],
  activityHistory: []
});

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects implements OnInit {

  private readonly projectService = inject(ProjectService);
  readonly projects = signal<Project[]>([]);
  readonly selectedProject = signal<Project | null>(null);

  readonly searchText = signal('');
  readonly statusFilter = signal('All');
  readonly priorityFilter = signal('All');
  readonly teamFilter = signal('All');

  readonly loading = signal(true);
  readonly errorMessage = signal('');

  // CRUD state
  readonly formOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly submitting = signal(false);
  readonly formError = signal('');
  readonly deleteTarget = signal<Project | null>(null);
  readonly deleting = signal(false);
  readonly notice = signal('');

  // The form edits this plain draft object (same pattern as the
  // Service Requests create form). ngModel updates come from DOM
  // events, which zoneless change detection does track.
  draft: ProjectDraft = emptyDraft();

  ngOnInit(): void {
    this.loadProjects();
  }

  // Fetch projects from the backend
  loadProjects(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.projectService.getProjects().subscribe({
      next: (data: Project[]) => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading projects:', error);

        this.errorMessage.set('Unable to load projects. Please try again.');
        this.loading.set(false);
      }
    });
  }

  // Summary calculations
  readonly totalProjects = computed(() => this.projects().length);

  readonly inProgressCount = computed(
    () => this.projects().filter(p => p.status === 'In Progress').length
  );

  readonly completedCount = computed(
    () => this.projects().filter(p => p.status === 'Completed').length
  );

  readonly onHoldCount = computed(
    () => this.projects().filter(p => p.status === 'On Hold').length
  );

  // Search and filtering
  readonly filteredProjects = computed<Project[]>(() => {
    const search = this.searchText().trim().toLowerCase();

    return this.projects().filter(project => {

      const matchesSearch =
        project.name.toLowerCase().includes(search) ||
        project.projectCode.toLowerCase().includes(search) ||
        project.manager.toLowerCase().includes(search) ||
        project.team.toLowerCase().includes(search);

      const matchesStatus =
        this.statusFilter() === 'All' ||
        project.status === this.statusFilter();

      const matchesPriority =
        this.priorityFilter() === 'All' ||
        project.priority === this.priorityFilter();

      const matchesTeam =
        this.teamFilter() === 'All' ||
        project.team === this.teamFilter();

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesTeam
      );
    });
  });

  // Get unique teams dynamically
  readonly teams = computed<string[]>(
    () => [...new Set(this.projects().map(p => p.team))]
  );

  // Project details panel
  viewDetails(project: Project): void {
    this.selectedProject.set(project);
  }

  closeDetails(): void {
    this.selectedProject.set(null);
  }

  // ---------- Create / Edit form ----------

  openCreateForm(): void {
    this.draft = emptyDraft();
    this.editingId.set(null);
    this.formError.set('');
    this.formOpen.set(true);
  }

  openEditForm(project: Project): void {
    // Deep copy so typing in the form never mutates the card behind it
    this.draft = JSON.parse(JSON.stringify(project)) as ProjectDraft;
    this.editingId.set(project.id);
    this.formError.set('');
    this.formOpen.set(true);
    this.selectedProject.set(null);
  }

  closeForm(): void {
    if (this.submitting()) return;
    this.formOpen.set(false);
  }

  addWorkflowStep(): void {
    this.draft.workflow.push({ title: '', description: '', status: 'Pending' });
  }

  removeWorkflowStep(index: number): void {
    this.draft.workflow.splice(index, 1);
  }

  addTask(): void {
    this.draft.tasks.push({ task: '', assignedTo: '', dueDate: '', status: 'Pending' });
  }

  removeTask(index: number): void {
    this.draft.tasks.splice(index, 1);
  }

  saveProject(): void {
    const d = this.draft;

    // Same required fields the backend enforces — fail fast in the UI
    if (!d.projectCode.trim() || !d.name.trim() || !d.manager.trim() ||
        !d.team.trim() || !d.startDate || !d.endDate) {
      this.formError.set('Please complete all required fields before saving.');
      return;
    }

    const payload: Project = {
      id: this.editingId() ?? 0,
      projectCode: d.projectCode.trim(),
      name: d.name.trim(),
      description: d.description.trim(),
      manager: d.manager.trim(),
      team: d.team.trim(),
      priority: d.priority,
      status: d.status,
      startDate: d.startDate,
      endDate: d.endDate,
      progress: Math.min(100, Math.max(0, Number(d.progress) || 0)),
      image: d.image.trim(),
      // Drop half-typed rows; keep complete ones
      workflow: d.workflow.filter(s => s.title.trim()),
      tasks: d.tasks.filter(t => t.task.trim()),
      serviceRequests: d.serviceRequests,
      activityHistory: d.activityHistory
    };

    this.formError.set('');
    this.submitting.set(true);

    const request = this.editingId() === null
      ? this.projectService.createProject(payload)
      : this.projectService.updateProject(this.editingId()!, payload);

    request.subscribe({
      next: (saved) => {
        // Efficiency: patch the local list from the server's response
        // instead of re-downloading every project.
        if (this.editingId() === null) {
          this.projects.update(list => [...list, saved]);
          this.showNotice(`Project ${saved.projectCode} created.`);
        } else {
          this.projects.update(list =>
            list.map(p => (p.id === saved.id ? saved : p))
          );
          if (this.selectedProject()?.id === saved.id) {
            this.selectedProject.set(saved);
          }
          this.showNotice(`Project ${saved.projectCode} updated.`);
        }
        this.submitting.set(false);
        this.formOpen.set(false);
      },
      error: (error) => {
        console.error('Error saving project:', error);
        this.formError.set(
          error?.status === 409
            ? 'A project with this project code already exists.'
            : 'Unable to save the project. Please try again.'
        );
        this.submitting.set(false);
      }
    });
  }

  // ---------- Delete ----------

  askDelete(project: Project): void {
    this.deleteTarget.set(project);
  }

  cancelDelete(): void {
    if (this.deleting()) return;
    this.deleteTarget.set(null);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;

    this.deleting.set(true);

    this.projectService.deleteProject(target.id).subscribe({
      next: () => {
        this.projects.update(list => list.filter(p => p.id !== target.id));
        if (this.selectedProject()?.id === target.id) {
          this.selectedProject.set(null);
        }
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.showNotice(`Project ${target.projectCode} deleted.`);
      },
      error: (error) => {
        console.error('Error deleting project:', error);
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.showNotice('Unable to delete the project. Please try again.');
      }
    });
  }

  // ---------- Helpers ----------

  private showNotice(message: string): void {
    this.notice.set(message);
    setTimeout(() => this.notice.set(''), 4000);
  }

  // CSS status classes
  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  getPriorityClass(priority: string): string {
    return priority.toLowerCase();
  }
}
