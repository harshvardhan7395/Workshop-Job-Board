import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Job, TECHNICIANS, Technician } from '../../models/job.model';
import { selectJobsByTechnician } from '../../store/job.selectors';
import { TechnicianColumnComponent } from '../technician-column/technician-column.component';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, TechnicianColumnComponent],
  template: `
    <mat-toolbar color="primary">
      <span>Workshop Job Board</span>
      <span style="margin-left: 8px; font-size: 14px; opacity: 0.8">— Live via Socket.io + NgRx</span>
    </mat-toolbar>

    <div class="board">
      <app-technician-column
        *ngFor="let tech of technicians"
        [technician]="tech"
        [jobs]="(jobsByTechnician[tech.id] | async) ?? []"
        [allListIds]="allListIds"
      ></app-technician-column>
    </div>
  `,
  styles: [`
    .board {
      display: flex;
      flex-direction: row;
      justify-content: center;
      padding: 24px;
      gap: 16px;
      min-height: calc(100vh - 64px);
      background: #f0f2f5;
    }
  `],
})
export class BoardComponent implements OnInit {
  technicians: Technician[] = TECHNICIANS;
  allListIds: string[] = TECHNICIANS.map((t) => t.id);
  jobsByTechnician: Record<string, Observable<Job[]>> = {};

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.technicians.forEach((tech) => {
      this.jobsByTechnician[tech.id] = this.store.select(
        selectJobsByTechnician(tech.id)
      );
    });
  }
}
