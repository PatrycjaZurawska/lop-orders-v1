import { Component, Output, EventEmitter } from '@angular/core';
import { RecentPatients } from '../recent-patients/recent-patients';
import type { Patient } from '../recent-patients/recent-patients';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RecentPatients],
  template: `
    <main class="dashboard-main">

      <!-- Widget area -->
      <div class="widget-area">
        <app-recent-patients (patientSelected)="patientSelected.emit($event)" />
      </div>

    </main>
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; }

    .dashboard-main {
      display: flex; flex-direction: column; flex: 1;
      padding: 8px; gap: 8px;
      background: transparent; /* texture shows through */
    }

    /* Widget area — flex row, wraps on narrow screens */
    .widget-area {
      flex: 1; overflow: auto;
      display: flex; flex-wrap: wrap; gap: 12px;
      align-items: flex-start; align-content: flex-start;
    }
    /* Equal height for all widgets */
    .widget-area > * { height: 420px; }
  `
})
export class Dashboard {
  @Output() patientSelected = new EventEmitter<{ patient: Patient; index: number }>();
}
