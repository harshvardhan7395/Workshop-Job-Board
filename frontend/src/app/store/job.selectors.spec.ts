import { adapter, initialState } from './job.reducer';
import { selectJobsByTechnician, selectJobCountByTechnician } from './job.selectors';
import { Job } from '../models/job.model';

const mockJob = (id: string, technicianId: string): Job => ({
  id,
  title: `Job ${id}`,
  technicianId,
  status: 'pending',
});

describe('selectJobsByTechnician', () => {
  it('should return only jobs belonging to the given technician', () => {
    const state = {
      jobs: adapter.setAll(
        [mockJob('j1', 't1'), mockJob('j2', 't1'), mockJob('j3', 't2')],
        initialState
      ),
    };
    const result = selectJobsByTechnician('t1').projector(
      adapter.getSelectors().selectAll(state.jobs)
    );
    expect(result).toHaveLength(2);
    expect(result.every((j) => j.technicianId === 't1')).toBe(true);
  });

  it('should return empty array when technician has no jobs', () => {
    const state = {
      jobs: adapter.setAll([mockJob('j1', 't1')], initialState),
    };
    const result = selectJobsByTechnician('t99').projector(
      adapter.getSelectors().selectAll(state.jobs)
    );
    expect(result).toHaveLength(0);
  });
});

describe('selectJobCountByTechnician', () => {
  it('should return correct job count for a technician', () => {
    const jobs = [mockJob('j1', 't1'), mockJob('j2', 't1'), mockJob('j3', 't2')];
    const count = selectJobCountByTechnician('t1').projector(
      jobs.filter((j) => j.technicianId === 't1')
    );
    expect(count).toBe(2);
  });
});
