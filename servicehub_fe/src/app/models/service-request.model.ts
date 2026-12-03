
export interface ServiceRequest {
  id: number;
  requestId: string;
  title: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Pending' | 'Waiting' | 'Resolved';
  assignedTo: string;
  requestedBy: string;
  createdAt: string;
  description: string;
}

export type NewServiceRequest = Pick<
  ServiceRequest,
  'title' | 'description' | 'category' | 'priority' | 'requestedBy' | 'assignedTo'
>;

export type UpdateServiceRequest = Pick<
  ServiceRequest,
  'title' | 'description' | 'category' | 'priority' | 'status' | 'requestedBy' | 'assignedTo' | 'createdAt'
>;