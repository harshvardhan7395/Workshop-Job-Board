import { adapter, initialState, jobsReducer } from './job.reducer';
import {
  assignJobFailure,
  assignJobOptimistic,
  assignJobSuccess,
  jobUpdated,
  loadJobsSuccess,
} from './job.actions';
import { Job } from '../models/job.model';

const mockJob = (overrides: Partial<Job> = {}): Job => ({
  id: 'j1',
  title: 'Dent repair',
  technicianId: 't1',
  status: 'pending',
  ...overrides,
});

describe('jobsReducer', () => {
  it('should set all jobs when loadJobsSuccess is dispatched', () => {
    const jobs = [mockJob({ id: 'j1' }), mockJob({ id: 'j2', technicianId: 't2' })];
    const state = jobsReducer(initialState, loadJobsSuccess({ jobs }));
    expect(adapter.getSelectors().selectAll(state)).toHaveLength(2);
    expect(state.ids).toEqual(['j1', 'j2']);
  });

  it('should upsert job when jobUpdated is dispatched', () => {
    const seed = adapter.setAll([mockJob()], initialState);
    const updated = mockJob({ title: 'Updated title' });
    const state = jobsReducer(seed, jobUpdated({ job: updated }));
    expect(adapter.getSelectors().selectEntities(state)['j1']?.title).toBe('Updated title');
  });

  it('should update technicianId optimistically when assignJobOptimistic is dispatched', () => {
    const seed = adapter.setAll([mockJob({ technicianId: 't1' })], initialState);
    const state = jobsReducer(
      seed,
      assignJobOptimistic({ jobId: 'j1', newTechnicianId: 't2', previousTechnicianId: 't1' })
    );
    expect(adapter.getSelectors().selectEntities(state)['j1']?.technicianId).toBe('t2');
  });

  it('should upsert server-confirmed job when assignJobSuccess is dispatched', () => {
    const seed = adapter.setAll([mockJob({ technicianId: 't2' })], initialState);
    const confirmed = mockJob({ technicianId: 't2', status: 'in-progress' });
    const state = jobsReducer(seed, assignJobSuccess({ job: confirmed }));
    expect(adapter.getSelectors().selectEntities(state)['j1']?.status).toBe('in-progress');
  });

  it('should rollback technicianId when assignJobFailure is dispatched', () => {
    const seed = adapter.setAll([mockJob({ technicianId: 't2' })], initialState);
    const state = jobsReducer(
      seed,
      assignJobFailure({ jobId: 'j1', previousTechnicianId: 't1' })
    );
    expect(adapter.getSelectors().selectEntities(state)['j1']?.technicianId).toBe('t1');
  });
});
