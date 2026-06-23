import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { Job } from '../models/job.model';
import {
  assignJobFailure,
  assignJobOptimistic,
  assignJobSuccess,
  jobUpdated,
  loadJobsSuccess,
} from './job.actions';

export interface JobsState extends EntityState<Job> {}

export const adapter = createEntityAdapter<Job>({
  selectId: (job) => job.id,
});

export const initialState: JobsState = adapter.getInitialState();

export const jobsReducer = createReducer(
  initialState,

  on(loadJobsSuccess, (state, { jobs }) => adapter.setAll(jobs, state)),

  on(jobUpdated, (state, { job }) => adapter.upsertOne(job, state)),

  on(assignJobOptimistic, (state, { jobId, newTechnicianId }) =>
    adapter.updateOne({ id: jobId, changes: { technicianId: newTechnicianId } }, state)
  ),

  on(assignJobSuccess, (state, { job }) => adapter.upsertOne(job, state)),

  on(assignJobFailure, (state, { jobId, previousTechnicianId }) =>
    adapter.updateOne({ id: jobId, changes: { technicianId: previousTechnicianId } }, state)
  )
);
