export interface Asset {
  id: number;
  assetTag: string;
  name: string;
  category: 'Laptop' | 'Desktop' | 'Monitor' | 'Mobile' | 'Printer' | 'Other';
  manufacturer: string;
  assignedTo: string;
  department: string;
  purchaseDate: string;
  warrantyExpiry: string;
  status: 'Available' | 'Assigned' | 'Maintenance' | 'Decommissioned';
}
