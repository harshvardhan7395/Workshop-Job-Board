import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { Store } from '@ngrx/store';
import { Job, Technician } from '../../models/job.model';
import { assignJobOptimistic } from '../../store/job.actions';

@Component({
  selector: 'app-technician-column',
  standalone: true,
  imports: [CommonModule, DragDropModule, MatCardModule, MatChipsModule, MatBadgeModule],
  template: `
    <mat-card class="column" [attr.data-testid]="'column-' + technician.id">
      <mat-card-header>
        <mat-card-title>{{ technician.name }}</mat-card-title>
        <mat-chip [attr.data-testid]="'capacity-' + technician.id" class="capacity-chip">
          {{ jobs.length }} jobs
        </mat-chip>
      </mat-card-header>

      <mat-card-content>
        <div
          cdkDropList
          [id]="technician.id"
          [cdkDropListData]="jobs"
          [cdkDropListConnectedTo]="allListIds"
          (cdkDropListDropped)="onDrop($event)"
          class="job-list"
        >
          <mat-card
            *ngFor="let job of jobs"
            cdkDrag
            [cdkDragData]="job"
            data-testid="job-card"
            class="job-card"
          >
            <span class="job-title">{{ job.title }}</span>
            <mat-card-subtitle>{{ job.status }}</mat-card-subtitle>
          </mat-card>

          <div *ngIf="jobs.length === 0" class="empty-placeholder">
            Drop jobs here
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .column {
      min-width: 280px;
      max-width: 320px;
      min-height: 500px;
      margin: 0 8px;
      background: #fafafa;
    }
    mat-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .capacity-chip {
      margin-left: auto;
      font-size: 12px;
    }
    .job-list {
      min-height: 400px;
      padding: 8px 0;
    }
    .job-card {
      margin-bottom: 8px;
      cursor: grab;
      background: white;
      border-left: 4px solid #1976d2;
      padding: 4px;
    }
    .job-card:active { cursor: grabbing; }
    .job-title { font-weight: 500; font-size: 14px; }
    .cdk-drag-placeholder { opacity: 0.3; }
    .cdk-drag-animating { transition: transform 250ms; }
    .empty-placeholder {
      text-align: center;
      color: #aaa;
      padding: 32px 0;
      font-style: italic;
    }
  `],
})
export class TechnicianColumnComponent {
  @Input() technician!: Technician;
  @Input() jobs: Job[] = [];
  @Input() allListIds: string[] = [];

  constructor(private store: Store) {}

  onDrop(event: CdkDragDrop<Job[]>): void {
    if (event.previousContainer === event.container) return;
    const job: Job = event.item.data;
    this.store.dispatch(
      assignJobOptimistic({
        jobId: job.id,
        newTechnicianId: event.container.id,
        previousTechnicianId: event.previousContainer.id,
      })
    );
  }
}
