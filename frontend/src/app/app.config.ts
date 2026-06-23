import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { jobsReducer } from './store/job.reducer';
import { JobEffects } from './store/job.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideHttpClient(),
    provideStore({ jobs: jobsReducer }),
    provideEffects([JobEffects]),
  ],
};
