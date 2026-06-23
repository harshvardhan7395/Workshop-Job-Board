import { createAction, props } from '@ngrx/store';
import { Job } from '../models/job.model';

export const loadJobsSuccess = createAction(
  '[Jobs] Load Success',
  props<{ jobs: Job[] }>()
);

export const jobUpdated = createAction(
  '[Jobs] Socket Updated',
  props<{ job: Job }>()
);

export const assignJobOptimistic = createAction(
  '[Jobs] Assign Optimistic',
  props<{ jobId: string; newTechnicianId: string; previousTechnicianId: string }>()
);

export const assignJobSuccess = createAction(
  '[Jobs] Assign Success',
  props<{ job: Job }>()
);

export const assignJobFailure = createAction(
  '[Jobs] Assign Failure',
  props<{ jobId: string; previousTechnicianId: string }>()
);
