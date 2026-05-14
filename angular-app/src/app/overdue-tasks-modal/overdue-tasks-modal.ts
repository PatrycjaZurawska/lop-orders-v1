import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

interface OverdueTask {
  patient: string;
  room: string;
  task: string;
  status: 'new' | 'in-progress' | 'completed' | 'not-performed' | 'deferred';
  unit: string;
  clinician: string;
  critical?: boolean;
}

interface OverdueGroup {
  label: string;        // e.g. "12 days overdue (01.05.2026)"
  patientCount: number;
  tasks: OverdueTask[];
  expanded: boolean;
}

const MOCK_GROUPS: OverdueGroup[] = [
  {
    label: '12 days overdue (01.05.2026)',
    patientCount: 4,
    expanded: true,
    tasks: [
      { patient: 'Maria Lund',       room: 'Room 7 Bed C',  task: 'IV antibiotic administration', status: 'new',         unit: '4203B', clinician: 'Kingston-Kupiainen M.', critical: true },
      { patient: 'Pekka Nieminen',   room: 'Room 10 Bed C', task: 'Administer morning insulin',   status: 'completed',   unit: '3101Y', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Liisa Mäkinen',    room: 'Room 3 Bed A',  task: 'Blood pressure check',         status: 'in-progress', unit: '2102Y', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Jari Koskinen',    room: 'Room 5 Bed B',  task: 'Pain assessment',              status: 'new',         unit: '2102Y', clinician: 'Kingston-Kupiainen M.' },
    ]
  },
  {
    label: '10 days overdue (03.05.2026)',
    patientCount: 4,
    expanded: false,
    tasks: [
      { patient: 'James Harrington', room: 'Room 2 Bed A',  task: '12-lead ECG recording',        status: 'new',         unit: '2102Y', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Margaret Collins', room: 'Room 1 Bed A',  task: 'Pain assessment — NRS scale',  status: 'in-progress', unit: '4203B', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Robert Nolan',     room: 'Room 5 Bed C',  task: 'Vital signs monitoring',       status: 'new',         unit: '3101Y', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Patricia Walsh',   room: 'Room 8 Bed B',  task: 'Physiotherapy — gait training',status: 'in-progress', unit: '2102Y', clinician: 'Kingston-Kupiainen M.' },
    ]
  },
  {
    label: '1 hours overdue (13.05.2026)',
    patientCount: 4,
    expanded: false,
    tasks: [
      { patient: 'Dorothy Simmons',  room: 'Room 11 Bed A', task: 'Nebuliser — salbutamol/ipratropium', status: 'new',         unit: '4203B', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'William Fletcher', room: 'Room 6 Bed B',  task: 'Blood glucose check — capillary',   status: 'new',         unit: '3101Y', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Yuki Tanaka',      room: 'Room 9 Bed A',  task: 'Subcutaneous heparin injection',    status: 'new',         unit: '2102Y', clinician: 'Kingston-Kupiainen M.' },
      { patient: 'Fatima Al-Rashid', room: 'Room 14 Bed B', task: 'Oral medication administration',    status: 'in-progress', unit: '4203B', clinician: 'Kingston-Kupiainen M.' },
    ]
  }
];

@Component({
  selector: 'app-overdue-tasks-modal',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <!-- Modal header -->
    <div class="otm-header">
      <span class="otm-title">Overdue tasks</span>
      <button type="button" class="otm-close-btn" aria-label="Close" (click)="activeModal.dismiss()">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M15 5L5 15M5 5l10 10" stroke="#282C2F" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <!-- Sub-header: count + print -->
    <div class="otm-subhdr">
      <span class="otm-count">{{ totalCount }} overdue tasks</span>
      <button type="button" class="otm-icon-btn" aria-label="Print">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 9V3h12v6" stroke="#282c2f" stroke-width="1.5" stroke-linejoin="round"/>
          <rect x="2" y="9" width="20" height="10" rx="2" stroke="#282c2f" stroke-width="1.5"/>
          <rect x="6" y="15" width="12" height="6" stroke="#282c2f" stroke-width="1.5"/>
          <circle cx="18" cy="13" r="1" fill="#282c2f"/>
        </svg>
      </button>
    </div>

    <!-- Separator -->
    <div class="otm-separator"></div>

    <!-- Scrollable content -->
    <div class="otm-body">

      <!-- Groups: each group shows its own column header when expanded -->
      <div class="otm-group" *ngFor="let grp of groups">

        <!-- Accordion toggle row -->
        <div class="otm-grp-hdr" (click)="grp.expanded = !grp.expanded">
          <svg class="otm-grp-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L18 17H2L10 2Z" fill="#E07000" stroke="#E07000" stroke-width="1" stroke-linejoin="round"/>
            <path d="M10 8.5V12" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="10" cy="14.25" r="0.85" fill="white"/>
          </svg>
          <span class="otm-grp-label">{{ grp.label }}</span>
          <span class="otm-grp-spacer"></span>
          <span class="otm-grp-count">{{ grp.patientCount }} patient{{ grp.patientCount !== 1 ? 's' : '' }}</span>
          <svg class="otm-grp-chevron" [class.otm-grp-chevron--open]="grp.expanded"
               width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 8l5 5 5-5" stroke="#282C2F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <ng-container *ngIf="grp.expanded">

          <!-- Per-group column header row -->
          <div class="otm-col-hdr">
            <div class="otm-strip-spacer"></div>
            <div class="otm-col-patient">Patient</div>
            <div class="otm-col-task">Task</div>
            <div class="otm-col-status">Status</div>
            <div class="otm-col-unit">Executing unit</div>
            <div class="otm-col-clinician">Responsible clinician</div>
            <div class="otm-col-action"></div>
          </div>

          <!-- Task rows -->
          <div class="otm-task-row" [class.otm-task-row--alt]="i % 2 === 1"
               *ngFor="let task of grp.tasks; let i = index">

            <!-- Critical left strip (4 px) or transparent spacer -->
            <div [class]="task.critical ? 'otm-strip otm-strip--red' : 'otm-strip'"></div>

            <!-- Patient: name + room -->
            <div class="otm-col-patient">
              <div class="otm-patient-name">{{ task.patient }}</div>
              <div class="otm-patient-sub">{{ task.room }}</div>
            </div>

            <!-- Task name (orange caution icon if critical) -->
            <div class="otm-col-task">
              <svg *ngIf="task.critical" class="otm-task-crit-icon" width="14" height="14" viewBox="0 0 20 20" fill="none">
                <path d="M10 2L18 17H2L10 2Z" fill="#E07000" stroke="#E07000" stroke-width="1" stroke-linejoin="round"/>
                <path d="M10 8.5V12" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="10" cy="14.25" r="0.85" fill="white"/>
              </svg>
              <span class="otm-task-name-text">{{ task.task }}</span>
            </div>

            <!-- Status: SVG icon + label -->
            <div class="otm-col-status">
              <span class="otm-status-pill">
                <span class="otm-status-icon" [innerHTML]="statusIcon(task.status)"></span>
                {{ statusLabel(task.status) }}
              </span>
            </div>

            <!-- Executing unit: bordered box -->
            <div class="otm-col-unit">
              <span class="otm-unit-box">{{ task.unit }}</span>
            </div>

            <!-- Responsible clinician -->
            <div class="otm-col-clinician">{{ task.clinician }}</div>

            <!-- Action: circle + northeast arrow -->
            <div class="otm-col-action">
              <button type="button" class="otm-goto-btn" aria-label="Go to patient" title="Go to patient">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="10" cy="10" r="8.75" stroke="#282c2f" stroke-width="1.25"/>
                  <path d="M7.5 12.5L12.5 7.5M12.5 7.5H8.75M12.5 7.5V11.25"
                        stroke="#282c2f" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>

          </div>
        </ng-container>

      </div><!-- /group -->
    </div><!-- /otm-body -->
  `,
  styles: `
    :host {
      display: flex; flex-direction: column;
      max-height: 75vh; min-height: 400px;
    }

    /* ── Header ──────────────────────────────────────────── */
    .otm-header {
      display: flex; align-items: center; gap: 16px;
      padding: 16px 24px; flex-shrink: 0;
      border-bottom: 1px solid #ddddde;
    }
    .otm-title {
      flex: 1; font-size: 18px; font-weight: 500; color: #282c2f; line-height: 28px;
    }
    .otm-close-btn {
      display: flex; align-items: center; justify-content: center;
      background: none; border: none; cursor: pointer; padding: 4px;
      border-radius: 6px; flex-shrink: 0;
    }
    .otm-close-btn:hover { background: #edeeee; }

    /* ── Sub-header ──────────────────────────────────────── */
    .otm-subhdr {
      display: flex; align-items: center;
      padding: 8px 24px; flex-shrink: 0;
    }
    .otm-count { font-size: 14px; font-weight: 500; color: #282c2f; flex: 1; }
    .otm-icon-btn {
      display: flex; align-items: center; justify-content: center;
      background: none; border: 1px solid #cbcccd; border-radius: 6px;
      padding: 4px 6px; cursor: pointer;
    }
    .otm-icon-btn:hover { background: #edeeee; }

    .otm-separator { height: 1px; background: #cbcccd; flex-shrink: 0; }

    /* ── Scrollable body ─────────────────────────────────── */
    .otm-body { flex: 1 1 0; overflow-y: auto; overflow-x: auto; min-height: 0; }

    /* ── Column widths (shared between header row and data rows) ── */
    .otm-strip-spacer { width: 4px; min-width: 4px; flex-shrink: 0; }
    .otm-col-patient   { flex: 0 0 160px; min-width: 160px; }
    .otm-col-task      { flex: 1 1 200px; min-width: 200px; }
    .otm-col-status    { flex: 0 0 130px; min-width: 130px; }
    .otm-col-unit      { flex: 0 0 120px; }
    .otm-col-clinician { flex: 1 1 160px; min-width: 160px; }
    .otm-col-action    { flex: 0 0 52px; display: flex; align-items: center; justify-content: center; }

    /* ── Group accordion header ───────────────────────────── */
    .otm-grp-hdr {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 16px; background: #fff;
      border-bottom: 1px solid #cbcccd; cursor: pointer;
      position: sticky; top: 0; z-index: 5;
    }
    .otm-grp-hdr:hover { background: #f6f6f7; }
    .otm-grp-icon { flex-shrink: 0; }
    .otm-grp-label {
      font-size: 16px; font-weight: 700; color: #282c2f;
    }
    .otm-grp-spacer { flex: 1; }
    .otm-grp-count {
      font-size: 16px; font-weight: 400; color: #64676a; white-space: nowrap;
    }
    .otm-grp-chevron {
      flex-shrink: 0; transition: transform 0.15s ease;
      transform: rotate(-90deg);
    }
    .otm-grp-chevron--open { transform: rotate(0deg); }

    /* ── Per-group column header row ─────────────────────── */
    .otm-col-hdr {
      display: flex; align-items: center;
      background: #edeeee; border-bottom: 1px solid #cbcccd;
      font-size: 13px; font-weight: 500; color: #282c2f;
      min-width: max-content;
    }
    .otm-col-hdr > div {
      padding: 6px 8px; height: 36px; display: flex; align-items: center;
    }
    .otm-col-hdr .otm-col-task { gap: 6px; }

    /* ── Task rows ───────────────────────────────────────── */
    .otm-task-row {
      display: flex; align-items: stretch;
      border-bottom: 1px solid #edeeee;
      background: #fff; min-width: max-content;
      font-size: 13px; color: #282c2f;
    }
    .otm-task-row--alt { background: #f6f6f7; }

    /* Critical left strip */
    .otm-strip {
      width: 4px; min-width: 4px; flex-shrink: 0; background: transparent;
    }
    .otm-strip--red { background: #d82f33; }

    /* Cell padding (all data cells) */
    .otm-task-row > div:not(.otm-strip) {
      padding: 6px 8px; min-height: 44px; display: flex; align-items: center;
    }

    /* Patient cell: two-line layout */
    .otm-col-patient { flex-direction: column; align-items: flex-start !important; }
    .otm-patient-name {
      font-weight: 500; font-size: 13px; color: #282c2f;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }
    .otm-patient-sub {
      font-size: 11px; color: #64676a;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }

    /* Task cell */
    .otm-col-task { gap: 5px; }
    .otm-task-crit-icon { flex-shrink: 0; }
    .otm-task-name-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Status cell */
    .otm-status-pill { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    .otm-status-icon { display: flex; align-items: center; flex-shrink: 0; }
    .otm-status-icon svg { display: block; }

    /* Executing unit: bordered read-only box */
    .otm-unit-box {
      display: inline-block;
      border: 1px solid #cbcccd; border-radius: 6px;
      padding: 2px 8px; font-size: 12px; color: #282c2f;
      background: #fff; white-space: nowrap;
    }

    /* Go-to button */
    .otm-goto-btn {
      display: flex; align-items: center; justify-content: center;
      background: none; border: none; cursor: pointer; padding: 4px;
      border-radius: 6px;
    }
    .otm-goto-btn:hover { background: #edeeee; }
  `
})
export class OverdueTasksModal {
  activeModal = inject(NgbActiveModal);
  private sanitizer = inject(DomSanitizer);

  groups: OverdueGroup[] = MOCK_GROUPS.map(g => ({ ...g, tasks: [...g.tasks] }));

  get totalCount(): number {
    return this.groups.reduce((sum, g) => sum + g.tasks.length, 0);
  }

  statusIcon(status: string): SafeHtml {
    const icons: Record<string, string> = {
      'new':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
           <circle cx="8" cy="8" r="6.5" stroke="#f89a2e" stroke-width="1.5"/>
         </svg>`,
      'in-progress':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
           <circle cx="8" cy="8" r="6.5" stroke="#d1e3ff" stroke-width="1.5"/>
           <path d="M8 1.5A6.5 6.5 0 0 1 14.5 8" stroke="#1861f2" stroke-width="1.5" stroke-linecap="round"/>
         </svg>`,
      'completed':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
           <circle cx="8" cy="8" r="8" fill="#2ebe74"/>
           <path d="M4.5 8.5L6.5 10.5L11.5 5.5" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
         </svg>`,
      'not-performed':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
           <circle cx="8" cy="8" r="8" fill="#9ca3af"/>
           <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
         </svg>`,
      'deferred':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
           <circle cx="8" cy="8" r="6.5" stroke="#9ca3af" stroke-width="1.5" stroke-dasharray="3 2"/>
         </svg>`,
    };
    return this.sanitizer.bypassSecurityTrustHtml(icons[status] ?? icons['new']);
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress', 'completed': 'Completed',
      'not-performed': 'Not performed', 'deferred': 'Deferred',
    };
    return map[status] ?? status;
  }
}
