import { Component, Output, EventEmitter } from '@angular/core';
import { RecentPatients } from '../recent-patients/recent-patients';
import { MessagesWidget } from '../messages-widget/messages-widget';
import type { Patient } from '../recent-patients/recent-patients';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RecentPatients, MessagesWidget],
  template: `
    <main class="dashboard-main">

      <!-- Widget area -->
      <div class="widget-area">
        <app-recent-patients (patientSelected)="patientSelected.emit($event)" />
        <app-messages-widget />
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

    /* Widget area — two-column grid: recent patients | messages */
    .widget-area {
      flex: 1; overflow: auto;
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 12px;
      align-items: start;
      align-content: start;
    }
  `
})
export class Dashboard {
  @Output() patientSelected = new EventEmitter<{ patient: Patient; index: number }>();
}
