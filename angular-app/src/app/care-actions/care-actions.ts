/*
  ASSUMPTIONS AND DEFERRALS
  - Status badges use Spine .badge class with custom bg colors (Figma signal colors).
  - First two rows show dual badge (Critical + workflow status) as in Figma.
  - "Executing unit" column uses Spine form-select.
  - Rows are all white — Spine .table without .table-striped.
  - "28 orders" count is static mock.
  - Print/settings icon buttons use Spine icon classes (icon-printer, icon-settings).
  - Sort arrows on "Created" column are decorative.
  - Filter chips have × close buttons but no remove logic (prototype).
  - Data (patient names, PIDs) mocked from Figma screenshot.
*/
import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

export interface OrderRow {
  created: string;
  patient: string;
  pid: string;
  severity?: 'critical';
  status: 'new' | 'in-progress' | 'completed' | 'pending' | 'cancelled';
  tasks: string;
  unit: string;
  clinician: string;
  assignedBy: string;
}

@Component({
  selector: 'app-care-actions',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <div class="ca-outer">
      <div class="card ca-card">
        <div class="card-body p-0 d-flex flex-column h-100">

          <!-- Title row + settings icon (Spine btn-icon) -->
          <div class="d-flex align-items-center justify-content-between px-3 pt-3 pb-2 flex-shrink-0">
            <h2 class="ca-title mb-0">Care Actions</h2>
            <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Module settings">
              <span class="icon icon-settings icon-size-3"></span>
            </button>
          </div>

          <!-- Tabs: Orders (active #1861f2), Tasks, Schedule + filler spacer -->
          <div class="ca-tabs-row px-3">
            <button type="button" class="ca-tab ca-tab-active">
              <span class="ca-tab-label ca-tab-label-active">Orders</span>
              <div class="ca-tab-line ca-tab-line-active"></div>
            </button>
            <button type="button" class="ca-tab">
              <span class="ca-tab-label ca-tab-label-inactive">Tasks</span>
              <div class="ca-tab-line ca-tab-line-inactive"></div>
            </button>
            <button type="button" class="ca-tab">
              <span class="ca-tab-label ca-tab-label-inactive">Schedule</span>
              <div class="ca-tab-line ca-tab-line-inactive"></div>
            </button>
            <div class="ca-tab ca-tab-filler">
              <div class="ca-tab-line ca-tab-line-inactive"></div>
            </div>
          </div>

          <!-- Filter row 1: search + filter + chips + action buttons -->
          <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2 flex-shrink-0 flex-wrap">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <input type="text" class="form-control form-control-sm ca-search"
                     placeholder="Søk" aria-label="Search orders" />
              <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Show filters">
                <span class="icon icon-filter icon-size-3"></span>
              </button>
              <span class="ca-chip ca-chip-gray">My orders</span>
              <span class="ca-chip ca-chip-green">
                My open orders
                <button type="button" class="chip-close" aria-label="Remove">×</button>
              </span>
              <span class="ca-chip ca-chip-gray">Referrals</span>
            </div>
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              <button type="button" class="btn btn-secondary btn-sm">Clear filters</button>
              <button type="button" class="btn btn-primary btn-sm">+ New order</button>
            </div>
          </div>

          <!-- Filter row 2: view chips + count + icons -->
          <div class="d-flex align-items-center justify-content-between gap-2 px-3 pb-2 flex-shrink-0 flex-wrap">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <span class="ca-chip ca-chip-blue">2102Y <button type="button" class="chip-close" aria-label="Remove">×</button></span>
              <span class="ca-chip ca-chip-blue">2102Y <button type="button" class="chip-close" aria-label="Remove">×</button></span>
              <span class="ca-chip ca-chip-blue">Ward order <button type="button" class="chip-close" aria-label="Remove">×</button></span>
              <span class="ca-chip ca-chip-blue">Referral order <button type="button" class="chip-close" aria-label="Remove">×</button></span>
              <span class="ca-chip ca-chip-blue">Phone order <button type="button" class="chip-close" aria-label="Remove">×</button></span>
              <span class="ca-chip ca-chip-blue">New <button type="button" class="chip-close" aria-label="Remove">×</button></span>
              <span class="ca-chip ca-chip-blue">In progress <button type="button" class="chip-close" aria-label="Remove">×</button></span>
            </div>
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              <span class="ca-order-count">28 orders</span>
              <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Print">
                <span class="icon icon-printer icon-size-3"></span>
              </button>
              <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Column settings">
                <span class="icon icon-settings icon-size-3"></span>
              </button>
            </div>
          </div>

          <!-- Orders table — Spine .table, no .table-striped = all-white rows -->
          <div class="ca-table-scroll">
            <table class="table mb-0" style="table-layout:fixed">
              <colgroup>
                <col style="width:164px" />
                <col />
                <col />
                <col />
                <col style="width:140px" />
                <col />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Created <span class="ca-sort" aria-hidden="true">&#8645;</span></th>
                  <th scope="col">Patient</th>
                  <th scope="col">Status</th>
                  <th scope="col">Tasks/orders</th>
                  <th scope="col">Executing unit</th>
                  <th scope="col">Responsible clinician</th>
                  <th scope="col">Assigned by</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let order of orders">
                  <td>{{ order.created }}</td>
                  <td class="ca-td-patient">
                    <div class="ca-patient-name">{{ order.patient }}</div>
                    <div class="ca-patient-pid">{{ order.pid }}</div>
                  </td>
                  <td class="ca-td-status">
                    <span *ngIf="order.severity === 'critical'"
                          class="badge ca-badge-critical me-1">Critical</span>
                    <span class="badge" [class]="'badge ' + statusBadgeClass(order.status)">
                      {{ statusLabel(order.status) }}
                    </span>
                  </td>
                  <td><strong>{{ order.tasks }}</strong> tasks completed <span class="ca-info">&#9432;</span></td>
                  <td>
                    <select class="form-select form-select-sm ca-unit-select">
                      <option>{{ order.unit }}</option>
                    </select>
                  </td>
                  <td>{{ order.clinician }}</td>
                  <td>{{ order.assignedBy }}</td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; overflow: hidden; }

    .ca-outer { display: flex; flex-direction: column; flex: 1; padding: 8px; overflow: hidden; }

    /* Spine .card — stretch to fill and use flex-col */
    .ca-card { flex: 1; overflow: hidden; display: flex; flex-direction: column; }

    /* Figma: Module title — Inter Regular 22px, #282c2f */
    .ca-title {
      font-family: 'Inter', sans-serif; font-size: 22px; font-weight: 400;
      line-height: 32px; color: #282c2f;
    }

    /* ---- Tabs (matches IPHC_Tabs in dashboard.ts) ---- */
    .ca-tabs-row {
      display: flex; gap: 2px; align-items: flex-start;
      border-bottom: 1px solid #ddddde; flex-shrink: 0;
    }
    .ca-tab {
      display: flex; flex-direction: column; align-items: flex-start;
      justify-content: flex-end; background: transparent; border: none;
      cursor: pointer; border-radius: 6px 6px 0 0; padding: 0; flex-shrink: 0;
    }
    .ca-tab-filler { flex: 1; cursor: default; }
    .ca-tab-label {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      line-height: 24px; padding: 0 12px; display: block;
    }
    .ca-tab-label-active   { color: #1861f2; }
    .ca-tab-label-inactive { color: #64676a; }
    .ca-tab-line { height: 4px; border-radius: 4px; width: 100%; }
    .ca-tab-line-active   { background: #1861f2; }
    .ca-tab-line-inactive { background: #ddddde; }

    /* ---- Search — Spine form-control, h-32px ---- */
    .ca-search { max-width: 280px; min-width: 120px; height: 32px !important; font-size: 16px !important; border-radius: 8px !important; }

    /* ---- Chips (Figma: DS_Chips) ---- */
    .ca-chip {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; border-radius: 16px; padding: 2px 12px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      line-height: 20px; white-space: nowrap; cursor: default;
    }
    .ca-chip-gray  { background: #edeeee; color: #64676a; }
    .ca-chip-green { background: #94e4b3; color: #282c2f; border: 1px solid white; padding: 3px 13px; }
    .ca-chip-blue  { background: #89cdff; color: #282c2f; border: 1px solid white; padding: 3px 13px; }
    .chip-close {
      background: none; border: none; cursor: pointer; padding: 0;
      font-size: 14px; line-height: 1; color: inherit; opacity: 0.75;
    }
    .chip-close:hover { opacity: 1; }

    .ca-order-count { font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500; color: #282c2f; white-space: nowrap; }

    /* ---- Table scroll container ---- */
    .ca-table-scroll { flex: 1; overflow-y: auto; overflow-x: auto; border-top: 1px solid #cbcccd; }

    /* Sort indicator */
    .ca-sort { font-size: 12px; color: #64676a; margin-left: 4px; }

    /* Patient cell — two lines */
    .ca-td-patient { white-space: normal !important; vertical-align: middle !important; }
    .ca-patient-name { font-weight: 500; font-size: 16px; line-height: 24px; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ca-patient-pid  { font-size: 14px; line-height: 20px; color: #64676a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Status cell — flex for side-by-side badges */
    .ca-td-status { display: flex !important; align-items: center; gap: 4px; vertical-align: middle !important; }

    /* Status badge colors (Figma: LOP-order-statuses signal colors) */
    .ca-badge-critical   { background: #bc2426 !important; color: #f6f6f7 !important; }
    .ca-badge-new        { background: #ffd8ae !important; color: #282c2f !important; }
    .ca-badge-inprogress { background: #bae0ff !important; color: #282c2f !important; }
    .ca-badge-completed  { background: #94e4b3 !important; color: #282c2f !important; }
    .ca-badge-pending    { background: #ddddde !important; color: #282c2f !important; }
    .ca-badge-cancelled  { background: #f5c6cb !important; color: #282c2f !important; }

    .ca-info { margin-left: 4px; font-size: 13px; color: #64676a; cursor: help; }

    /* Executing unit — Spine form-select */
    .ca-unit-select { height: 30px !important; padding: 2px 8px !important; font-size: 14px !important; }
  `
})
export class CareActions {

  orders: OrderRow[] = [
    { created: '20.2.2024 11:35', patient: 'Anna Müller',    pid: '123455-9001', severity: 'critical', status: 'new',         tasks: '0/2', unit: '2102Y', clinician: 'Dr. Sonja Weber',           assignedBy: 'Dr. Erik Lund'       },
    { created: '20.2.2024 11:35', patient: 'Lars Hansen',    pid: '123455-9001', severity: 'critical', status: 'in-progress', tasks: '2/4', unit: '2102Y', clinician: 'Jonas Berg',                assignedBy: 'Nurse Maria Nilsson'  },
    { created: '20.2.2024 11:35', patient: 'Emilia Rossi',   pid: '123455-9001', status: 'new',         tasks: '0/1', unit: '3101Y', clinician: 'Karin Virtanen',            assignedBy: 'Dr. Lukas Schneider' },
    { created: '20.2.2024 11:35', patient: 'Annika Müller',  pid: '123455-9001', status: 'in-progress', tasks: '2/5', unit: '2102Y', clinician: 'Kingston-Kupiainen Maria', assignedBy: 'Dr. Petra Novak'    },
    { created: '20.2.2024 11:35', patient: 'Lea Fischer',    pid: '123455-9001', status: 'in-progress', tasks: '1/2', unit: '4203B', clinician: 'Dr. Markus Keller',         assignedBy: 'Nurse Hanna Koskinen'},
    { created: '20.2.2024 11:35', patient: 'Mikkel Jensen',  pid: '123455-9001', status: 'in-progress', tasks: '2/5', unit: '3101Y', clinician: 'Daniel Sørensen',           assignedBy: 'Dr. Elena Petrova'  },
    { created: '20.2.2024 11:35', patient: 'Sonja Lindberg', pid: '123455-9001', status: 'new',         tasks: '0/3', unit: '1104A', clinician: 'Dr. Anne Weber',             assignedBy: 'Dr. Thomas Bauer'   },
    { created: '20.2.2024 11:35', patient: 'Matteo Bianchi', pid: '123455-9001', status: 'in-progress', tasks: '4/6', unit: '2102Y', clinician: 'Mika Laine',                assignedBy: 'Nurse Ingrid Dahl'  },
    { created: '20.2.2024 11:35', patient: 'Nora Johansson', pid: '123455-9001', status: 'new',         tasks: '0/2', unit: '4203B', clinician: 'Laura Nieminen',            assignedBy: 'Dr. Karl Hoffmann'  },
    { created: '20.2.2024 11:35', patient: 'Daniel Schmidt', pid: '123455-9001', status: 'in-progress', tasks: '1/4', unit: '3101Y', clinician: 'Sanne Lindholm',            assignedBy: 'Dr. Eva Lundqvist'  },
    { created: '20.2.2024 11:35', patient: 'Klara Svensson', pid: '123455-9001', status: 'completed',   tasks: '2/2', unit: '2102Y', clinician: 'Jonas Aaltonen',            assignedBy: 'Nurse Lena Weber'   },
    { created: '20.2.2024 11:35', patient: 'Oliver Wagner',  pid: '123455-9001', status: 'in-progress', tasks: '2/3', unit: '1104A', clinician: 'Dr. Daniel Novak',          assignedBy: 'Dr. Antti Korhonen' },
    { created: '20.2.2024 11:35', patient: 'Elisa Conti',    pid: '123455-9001', status: 'in-progress', tasks: '1/2', unit: '4203B', clinician: 'Anna Bergström',            assignedBy: 'Dr. Martin Keller'  },
    { created: '20.2.2024 11:35', patient: 'Hendrik Olsen',  pid: '123455-9001', status: 'pending',     tasks: '1/5', unit: '2102Y', clinician: 'Erik Schneider',            assignedBy: 'Nurse Sara Niemi'   },
    { created: '20.2.2024 11:35', patient: 'Mia Becker',     pid: '123455-9001', status: 'cancelled',   tasks: '2/5', unit: '3101Y', clinician: 'Stefan Meier',              assignedBy: 'Dr. Lukas Bergmann' },
    { created: '20.2.2024 11:35', patient: 'Tobias Eriksen', pid: '123455-9001', status: 'completed',   tasks: '2/2', unit: '1104A', clinician: 'Petra Lind',                assignedBy: 'Dr. Hanna Weber'    },
    { created: '20.2.2024 11:35', patient: 'Clara Hoffmann', pid: '123455-9001', status: 'completed',   tasks: '3/3', unit: '2102Y', clinician: 'Elena Virtanen',            assignedBy: 'Nurse Elin Saarinen'},
    { created: '20.2.2024 11:35', patient: 'Laura Petersen', pid: '123455-9001', status: 'completed',   tasks: '1/1', unit: '3101Y', clinician: 'Anna Novak',                assignedBy: 'Dr. Matteo Ricci'   },
  ];

  statusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      'new': 'ca-badge-new', 'in-progress': 'ca-badge-inprogress',
      'completed': 'ca-badge-completed', 'pending': 'ca-badge-pending', 'cancelled': 'ca-badge-cancelled',
    };
    return map[status] ?? '';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress', 'completed': 'Completed',
      'pending': 'Pending', 'cancelled': 'Cancelled',
    };
    return map[status] ?? status;
  }
}
