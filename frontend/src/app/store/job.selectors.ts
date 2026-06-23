import { createFeatureSelector, createSelector } from '@ngrx/store';
import { adapter, JobsState } from './job.reducer';

export const selectJobsState = createFeatureSelector<JobsState>('jobs');

const { selectAll, selectEntities } = adapter.getSelectors(selectJobsState);

export const selectAllJobs = selectAll;
export const selectJobEntities = selectEntities;

export const selectJobsByTechnician = (technicianId: string) =>
  createSelector(selectAllJobs, (jobs) =>
    jobs.filter((job) => job.technicianId === technicianId)
  );

export const selectJobCountByTechnician = (technicianId: string) =>
  createSelector(
    selectJobsByTechnician(technicianId),
    (jobs) => jobs.length
  );
