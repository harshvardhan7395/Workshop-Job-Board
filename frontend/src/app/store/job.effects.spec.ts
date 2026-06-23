import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Observable, of, ReplaySubject } from 'rxjs';
import { Action } from '@ngrx/store';
import { JobEffects } from './job.effects';
import { SocketService } from '../services/socket.service';
import {
  assignJobFailure,
  assignJobOptimistic,
  assignJobSuccess,
} from './job.actions';
import { Job } from '../models/job.model';

const mockJob = (overrides: Partial<Job> = {}): Job => ({
  id: 'j1',
  title: 'Dent repair',
  technicianId: 't1',
  status: 'pending',
  ...overrides,
});

const mockSocketService = {
  on: () => of(),
};

describe('JobEffects', () => {
  let effects: JobEffects;
  let actions$: ReplaySubject<Action>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        JobEffects,
        provideMockActions(() => actions$),
        { provide: SocketService, useValue: mockSocketService },
      ],
    });

    effects = TestBed.inject(JobEffects);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('assignJob$', () => {
    it('should dispatch assignJobSuccess with server job when PATCH succeeds', (done) => {
      const confirmedJob = mockJob({ technicianId: 't2' });
      actions$.next(
        assignJobOptimistic({ jobId: 'j1', newTechnicianId: 't2', previousTechnicianId: 't1' })
      );

      effects.assignJob$.subscribe((action) => {
        expect(action).toEqual(assignJobSuccess({ job: confirmedJob }));
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/jobs/j1');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ technicianId: 't2' });
      req.flush(confirmedJob);
    });

    it('should dispatch assignJobFailure with previousTechnicianId when PATCH fails', (done) => {
      actions$.next(
        assignJobOptimistic({ jobId: 'j1', newTechnicianId: 't2', previousTechnicianId: 't1' })
      );

      effects.assignJob$.subscribe((action) => {
        expect(action).toEqual(
          assignJobFailure({ jobId: 'j1', previousTechnicianId: 't1' })
        );
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/jobs/j1');
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
