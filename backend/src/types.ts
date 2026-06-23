export interface Job {
  id: string;
  title: string;
  technicianId: string;
  status: 'pending' | 'in-progress' | 'done';
}

export interface Technician {
  id: string;
  name: string;
}
