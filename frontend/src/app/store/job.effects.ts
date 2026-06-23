import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Actions, createEffect, ofType, ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Job } from '../models/job.model';
import { SocketService } from '../services/socket.service';
import {
  assignJobFailure,
  assignJobOptimistic,
  assignJobSuccess,
  jobUpdated,
  loadJobsSuccess,
} from './job.actions';

@Injectable()
export class JobEffects {
  private readonly apiBase = 'http://localhost:3000/api';

  loadJobs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      switchMap(() =>
        this.http.get<Job[]>(`${this.apiBase}/jobs`).pipe(
          map((jobs) => loadJobsSuccess({ jobs }))
        )
      )
    )
  );

  socketJobUpdated$ = createEffect(() =>
    this.socketService.on<Job>('job:updated').pipe(
      map((job) => jobUpdated({ job }))
    )
  );

  assignJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(assignJobOptimistic),
      mergeMap(({ jobId, newTechnicianId, previousTechnicianId }) =>
        this.http
          .patch<Job>(`${this.apiBase}/jobs/${jobId}`, { technicianId: newTechnicianId })
          .pipe(
            map((job) => assignJobSuccess({ job })),
            catchError(() => of(assignJobFailure({ jobId, previousTechnicianId })))
          )
      )
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly http: HttpClient,
    private readonly socketService: SocketService
  ) {}
}
