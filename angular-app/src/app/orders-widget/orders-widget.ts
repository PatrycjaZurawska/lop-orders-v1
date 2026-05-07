import { Component, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

interface DashOrder {
  patient: string;
  pid: string;
  orderName: string;
  tasksStatus: string;
  assignee: string;
  status: 'new' | 'in-progress' | 'completed' | 'pending';
  severity?: 'critical';
}

type Assignment = 'unit' | 'me' | 'unassigned';

@Component({
  selector: 'app-orders-widget',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <!--
      ASSUMPTIONS AND DEFERRALS
      - Clicking "View all orders" and order name links are no-ops (no router integration).
      - Assignment filter (me/unassigned) is UI-only; all rows are shown regardless — real
        filtering would require a user identity API.
      - Mocked data: 10 rows representative of unit context.
      - "Patient view" shows same table but filtered to first patient (Anna Müller); a real
        implementation would derive the selected patient from app context.
    -->
    <div class="ow-card card">

      <!-- Card header — same pattern as Recent Patients -->
      <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
        <span class="fw-medium">Orders</span>

        <!-- Widget settings button + dropdown -->
        <div class="ow-cfg-wrap">
          <button class="btn btn-secondary btn-sm btn-icon"
                  (click)="showCfg.set(!showCfg())"
                  aria-label="Widget settings">
            <i class="icon icon-settings icon-size-3"></i>
          </button>
          <div class="ow-cfg-panel" *ngIf="showCfg()">
                <!-- Records to show -->
                <div class="ow-cfg-section">
                  <div class="ow-cfg-label">Records to show</div>
                  <div class="ow-cfg-chips">
                    <button *ngFor="let n of recordOptions" class="ow-cfg-chip"
                            [class.ow-cfg-chip-active]="recordCount() === n"
                            (click)="recordCount.set(n)">
                      {{ n === 999 ? 'All' : n }}
                    </button>
                  </div>
                </div>
                <!-- Status filter -->
                <div class="ow-cfg-section">
                  <div class="ow-cfg-label">Status</div>
                  <select class="form-select form-select-sm"
                          [value]="statusFilter()"
                          (change)="statusFilter.set($any($event.target).value)">
                    <option value="all">All statuses</option>
                    <option value="new">New</option>
                    <option value="in-progress">In progress</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <!-- Assignment filter -->
                <div class="ow-cfg-section">
                  <div class="ow-cfg-label">Assigned</div>
                  <div class="ow-cfg-radios">
                    <label class="ow-cfg-radio">
                      <input type="radio" name="ow-asgn" value="unit"
                             [checked]="assignment() === 'unit'"
                             (change)="assignment.set('unit')">
                      Whole unit
                    </label>
                    <label class="ow-cfg-radio">
                      <input type="radio" name="ow-asgn" value="me"
                             [checked]="assignment() === 'me'"
                             (change)="assignment.set('me')">
                      Assigned to me
                    </label>
                    <label class="ow-cfg-radio">
                      <input type="radio" name="ow-asgn" value="unassigned"
                             [checked]="assignment() === 'unassigned'"
                             (change)="assignment.set('unassigned')">
                      Unassigned
                    </label>
                  </div>
                </div>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="ow-table-wrap">
        <table class="table table-striped mb-0" style="table-layout:auto">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Order name</th>
              <th>Task status</th>
              <th>Assignee</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let o of visibleOrders"
                [class.ow-row-critical]="o.severity === 'critical'">
              <td class="ow-td-patient">
                <div class="ow-pt-name">{{ o.patient }}</div>
                <div class="ow-pt-pid">{{ o.pid }}</div>
              </td>
              <td>
                <a href="#" class="ow-order-link" (click)="$event.preventDefault()">
                  {{ o.orderName }}
                </a>
              </td>
              <td class="ow-td-tasks">{{ o.tasksStatus }}</td>
              <td class="ow-td-assignee">{{ o.assignee }}</td>
              <td>
                <div class="ow-status-cell">
                  <span *ngIf="o.severity === 'critical'" class="badge ow-badge-critical me-1">Critical</span>
                  <span class="badge" [class]="statusClass(o.status)">{{ statusLabel(o.status) }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="ow-empty" *ngIf="visibleOrders.length === 0">
          No orders match the selected filters.
        </div>
      </div>

      <!-- Footer -->
      <div class="ow-footer px-3 py-2 border-top d-flex justify-content-between align-items-center">
        <span class="ow-footer-count">{{ visibleOrders.length }} of {{ filteredOrders.length }} orders</span>
        <a href="#" class="ow-footer-link" (click)="$event.preventDefault()">View all orders →</a>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; flex: 1; height: 100%; }

    .ow-card { height: 100%; display: flex; flex-direction: column; overflow: hidden; }

    /* Config dropdown */
    .ow-cfg-wrap { position: relative; flex-shrink: 0; }
    .ow-cfg-panel {
      position: absolute; right: 0; top: calc(100% + 4px);
      width: 220px; background: #fff;
      border: 1px solid #cbcccd; border-radius: 6px;
      box-shadow: 0 4px 16px rgba(0,0,0,.12);
      z-index: 100; padding: 12px;
      display: flex; flex-direction: column; gap: 12px;
    }
    .ow-cfg-section { display: flex; flex-direction: column; gap: 6px; }
    .ow-cfg-label {
      font-size: 11px; font-weight: 600; text-transform: uppercase;
      color: #64676a; letter-spacing: .04em;
    }
    .ow-cfg-chips { display: flex; gap: 4px; flex-wrap: wrap; }
    .ow-cfg-chip {
      padding: 2px 10px; border-radius: 12px; font-size: 12px;
      border: 1px solid #cbcccd; background: #fff; cursor: pointer;
      color: #282c2f;
    }
    .ow-cfg-chip:hover { background: #f0f4ff; border-color: #1861f2; }
    .ow-cfg-chip-active {
      background: #1861f2 !important; border-color: #1861f2 !important;
      color: #fff !important;
    }
    .ow-cfg-radios { display: flex; flex-direction: column; gap: 4px; }
    .ow-cfg-radio {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; cursor: pointer;
    }
    .ow-cfg-radio input { cursor: pointer; accent-color: #1861f2; }

    /* Table */
    .ow-table-wrap { flex: 1; overflow-y: auto; overflow-x: auto; min-height: 0; }

    .ow-td-patient { min-width: 120px; }
    .ow-pt-name { font-weight: 500; color: #282c2f; white-space: nowrap; }
    .ow-pt-pid { font-size: 11px; color: #64676a; }
    .ow-td-tasks { white-space: nowrap; color: #64676a; font-size: 12px; }
    .ow-td-assignee { white-space: nowrap; }

    .ow-order-link {
      color: #1861f2; text-decoration: none; font-weight: 500;
      white-space: nowrap;
    }
    .ow-order-link:hover { text-decoration: underline; }

    /* Status cell */
    .ow-status-cell { display: flex; align-items: center; gap: 4px; flex-wrap: nowrap; }

    /* Critical row accent */
    .ow-row-critical td:first-child { border-left: 3px solid #bc2426; }
    .ow-row-critical { background: #fff9f9 !important; }

    /* Badges — same colours as care-actions */
    .ow-badge-critical  { background: #bc2426 !important; color: #f6f6f7 !important; }
    .ow-badge-new       { background: #ffd8ae !important; color: #282c2f !important; }
    .ow-badge-inprogress{ background: #bae0ff !important; color: #282c2f !important; }
    .ow-badge-completed { background: #94e4b3 !important; color: #282c2f !important; }
    .ow-badge-pending   { background: #ddddde !important; color: #282c2f !important; }

    /* Empty state */
    .ow-empty {
      padding: 24px; text-align: center;
      color: #64676a; font-size: 13px;
    }

    /* Footer */
    .ow-footer { flex-shrink: 0; }
    .ow-footer-count { font-size: 12px; color: #64676a; }
    .ow-footer-link { font-size: 12px; color: #1861f2; text-decoration: none; }
    .ow-footer-link:hover { text-decoration: underline; }
  `
})
export class OrdersWidget {
  scope       = signal<'unit' | 'patient'>('unit');
  assignment  = signal<Assignment>('unit');
  statusFilter = signal<string>('all');
  recordCount  = signal<number>(5);
  showCfg      = signal(false);

  recordOptions = [5, 10, 20, 999];

  assignOptions: { value: Assignment; label: string }[] = [
    { value: 'unit',       label: 'Whole unit' },
    { value: 'me',         label: 'Assigned to me' },
    { value: 'unassigned', label: 'Unassigned' },
  ];

  allOrders: DashOrder[] = [
    { patient: 'Anna Müller',    pid: '123455-9001', orderName: 'Blood Draw',               tasksStatus: '2/3 completed', assignee: 'Sonja Weber',     status: 'in-progress', severity: 'critical' },
    { patient: 'Anna Müller',    pid: '123455-9001', orderName: 'Administer Amoxicillin',   tasksStatus: '0/2 completed', assignee: 'Sonja Weber',     status: 'new',         severity: 'critical' },
    { patient: 'Markus Schmidt', pid: '123456-9002', orderName: 'Administer Amoxicillin 500mg', tasksStatus: '1/3 completed', assignee: 'Julia Fischer', status: 'in-progress', severity: 'critical' },
    { patient: 'Laura Klein',    pid: '123457-9003', orderName: 'Wound Dressing Change',    tasksStatus: '1/1 completed', assignee: 'Peter Schneider', status: 'completed' },
    { patient: 'Felix Bauer',    pid: '123458-9004', orderName: 'Compression Stockings',    tasksStatus: '0/1 completed', assignee: 'Miriam Hoffmann', status: 'pending' },
    { patient: 'Sophie Lange',   pid: '123459-9005', orderName: 'Physiotherapy Session',    tasksStatus: '1/2 completed', assignee: 'Thomas Berger',   status: 'in-progress' },
    { patient: 'Klaus Mayer',    pid: '123460-9006', orderName: 'Echocardiogram',           tasksStatus: '0/1 completed', assignee: 'Sonja Weber',     status: 'new' },
    { patient: 'Eva Richter',    pid: '123461-9007', orderName: 'CT Head Scan',             tasksStatus: '1/1 completed', assignee: 'Julia Fischer',   status: 'completed' },
    { patient: 'Hans Vogel',     pid: '123462-9008', orderName: 'Bladder Catheterisation',  tasksStatus: '0/2 completed', assignee: 'Miriam Hoffmann', status: 'new' },
    { patient: 'Ingrid Braun',   pid: '123463-9009', orderName: 'Nebuliser Treatment',      tasksStatus: '1/3 completed', assignee: 'Thomas Berger',   status: 'in-progress' },
  ];

  get filteredOrders(): DashOrder[] {
    return this.allOrders
      .filter(o => this.scope() === 'unit' || o.patient === 'Anna Müller') // ASSUMPTION: patient view = first patient
      .filter(o => this.statusFilter() === 'all' || o.status === this.statusFilter());
  }

  get visibleOrders(): DashOrder[] {
    return this.filteredOrders.slice(0, this.recordCount());
  }

  statusClass(s: string): string {
    const map: Record<string, string> = {
      'new':         'ow-badge-new',
      'in-progress': 'ow-badge-inprogress',
      'completed':   'ow-badge-completed',
      'pending':     'ow-badge-pending',
    };
    return map[s] ?? 'ow-badge-pending';
  }

  statusLabel(s: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress',
      'completed': 'Completed', 'pending': 'Pending',
    };
    return map[s] ?? s;
  }
}
