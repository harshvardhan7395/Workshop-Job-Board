import { Job } from './types';

const jobStore = new Map<string, Job>([
  ['j1', { id: 'j1', title: 'Dent repair — Hood', technicianId: 't1', status: 'pending' }],
  ['j2', { id: 'j2', title: 'Smart repair — Door panel', technicianId: 't1', status: 'pending' }],
  ['j3', { id: 'j3', title: 'Hail damage — Roof', technicianId: 't1', status: 'pending' }],
  ['j4', { id: 'j4', title: 'Paint correction — Fender', technicianId: 't2', status: 'pending' }],
  ['j5', { id: 'j5', title: 'Dent repair — Boot lid', technicianId: 't2', status: 'pending' }],
  ['j6', { id: 'j6', title: 'Smart repair — Bumper', technicianId: 't2', status: 'pending' }],
  ['j7', { id: 'j7', title: 'Hail damage — Bonnet', technicianId: 't3', status: 'pending' }],
  ['j8', { id: 'j8', title: 'Dent repair — Side panel', technicianId: 't3', status: 'pending' }],
  ['j9', { id: 'j9', title: 'Paint correction — Door', technicianId: 't3', status: 'pending' }],
]);

export function getAllJobs(): Job[] {
  return Array.from(jobStore.values());
}

export function assignJob(id: string, technicianId: string): Job | null {
  const job = jobStore.get(id);
  if (!job) return null;
  const updated = { ...job, technicianId };
  jobStore.set(id, updated);
  return updated;
}
