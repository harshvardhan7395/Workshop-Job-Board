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

export const TECHNICIANS: Technician[] = [
  { id: 't1', name: 'Anna' },
  { id: 't2', name: 'Ben' },
  { id: 't3', name: 'Clara' },
];
