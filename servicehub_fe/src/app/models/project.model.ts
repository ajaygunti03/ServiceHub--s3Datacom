
export interface WorkflowStep {
  title: string;
  description: string;
  status: 'Completed' | 'In Progress' | 'Pending';
}

export interface ProjectTask {
  task: string;
  assignedTo: string;
  dueDate: string;
  status: 'Completed' | 'In Progress' | 'Pending';
}

export interface ServiceRequest {
  requestId: string;
  issue: string;
  status: string;
}

export interface ProjectActivity {
  date: string;
  activity: string;
  user: string;
}

export interface Project {
  id: number;
  projectCode: string;
  name: string;
  description: string;
  manager: string;
  team: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Planned' | 'In Progress' | 'Completed' | 'On Hold';
  startDate: string;
  endDate: string;
  progress: number;
  image: string;
  workflow: WorkflowStep[];
  tasks: ProjectTask[];
  serviceRequests: ServiceRequest[];
  activityHistory: ProjectActivity[];
}
