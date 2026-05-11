import { Component, signal, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { OrdersService } from '../orders.service';
import type { DashTask } from '../orders.service';

type Assignment = 'unit' | 'me' | 'unassigned';

@Component({
  selector: 'app-tasks-widget',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <!--
      ASSUMPTIONS AND DEFERRALS
      - "Today" = tasks with today's date; mock data represents today's task list.
      - Clicking task names is no-op (no router integration).
      - Assignment filter is UI-only — all rows shown regardless of assignment selection.
      - Patient view shows tasks for a single fixed patient (Anna Müller).
    -->
    <div class="tw-card card">

      <!-- Card header — same pattern as Recent Patients -->
      <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
        <span class="fw-medium">Tasks — Today</span>

        <!-- Widget settings button + dropdown -->
        <div class="tw-cfg-wrap">
          <button class="btn btn-secondary btn-sm btn-icon"
                  (click)="showCfg.set(!showCfg())"
                  aria-label="Widget settings">
            <i class="icon icon-settings icon-size-3"></i>
          </button>
          <div class="tw-cfg-panel" *ngIf="showCfg()">
                <!-- Records to show -->
                <div class="tw-cfg-section">
                  <div class="tw-cfg-label">Records to show</div>
                  <div class="tw-cfg-chips">
                    <button *ngFor="let n of recordOptions" class="tw-cfg-chip"
                            [class.tw-cfg-chip-active]="recordCount() === n"
                            (click)="recordCount.set(n)">
                      {{ n === 999 ? 'All' : n }}
                    </button>
                  </div>
                </div>
                <!-- Status filter -->
                <div class="tw-cfg-section">
                  <div class="tw-cfg-label">Status</div>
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
                <div class="tw-cfg-section">
                  <div class="tw-cfg-label">Assigned</div>
                  <div class="tw-cfg-radios">
                    <label class="tw-cfg-radio">
                      <input type="radio" name="tw-asgn" value="unit"
                             [checked]="assignment() === 'unit'"
                             (change)="assignment.set('unit')">
                      Whole unit
                    </label>
                    <label class="tw-cfg-radio">
                      <input type="radio" name="tw-asgn" value="me"
                             [checked]="assignment() === 'me'"
                             (change)="assignment.set('me')">
                      Assigned to me
                    </label>
                    <label class="tw-cfg-radio">
                      <input type="radio" name="tw-asgn" value="unassigned"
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
      <div class="tw-table-wrap">
        <table class="table table-striped mb-0" style="table-layout:auto">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Time</th>
              <th>Task</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of visibleTasks"
                [class.tw-row-critical]="t.severity === 'critical'">
              <td class="tw-td-patient">
                <div class="tw-pt-name">{{ t.patient }}</div>
                <div class="tw-pt-pid">{{ t.pid }}</div>
              </td>
              <td class="tw-td-time">{{ t.time }}</td>
              <td>
                <a href="#" class="tw-task-link" (click)="$event.preventDefault()">
                  {{ t.taskName }}
                </a>
              </td>
              <td>
                <div class="tw-status-cell">
                  <span *ngIf="t.severity === 'critical'" class="badge tw-badge-critical me-1">Critical</span>
                  <span class="badge" [class]="statusClass(t.status)">{{ statusLabel(t.status) }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="tw-empty" *ngIf="visibleTasks.length === 0">
          No tasks match the selected filters.
        </div>
      </div>

      <!-- Footer -->
      <div class="tw-footer px-3 py-2 border-top d-flex justify-content-between align-items-center">
        <span class="tw-footer-count">{{ visibleTasks.length }} of {{ filteredTasks.length }} tasks today</span>
        <a href="#" class="tw-footer-link" (click)="$event.preventDefault()">View all tasks →</a>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; flex: 1; height: 100%; }

    .tw-card { height: 100%; display: flex; flex-direction: column; overflow: hidden; }

    /* Config dropdown */
    .tw-cfg-wrap { position: relative; flex-shrink: 0; }
    .tw-cfg-panel {
      position: absolute; right: 0; top: calc(100% + 4px);
      width: 220px; background: #fff;
      border: 1px solid #cbcccd; border-radius: 6px;
      box-shadow: 0 4px 16px rgba(0,0,0,.12);
      z-index: 100; padding: 12px;
      display: flex; flex-direction: column; gap: 12px;
    }
    .tw-cfg-section { display: flex; flex-direction: column; gap: 6px; }
    .tw-cfg-label {
      font-size: 11px; font-weight: 600; text-transform: uppercase;
      color: #64676a; letter-spacing: .04em;
    }
    .tw-cfg-chips { display: flex; gap: 4px; flex-wrap: wrap; }
    .tw-cfg-chip {
      padding: 2px 10px; border-radius: 12px; font-size: 12px;
      border: 1px solid #cbcccd; background: #fff; cursor: pointer; color: #282c2f;
    }
    .tw-cfg-chip:hover { background: #f0f4ff; border-color: #1861f2; }
    .tw-cfg-chip-active {
      background: #1861f2 !important; border-color: #1861f2 !important; color: #fff !important;
    }
    .tw-cfg-radios { display: flex; flex-direction: column; gap: 4px; }
    .tw-cfg-radio {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; cursor: pointer;
    }
    .tw-cfg-radio input { cursor: pointer; accent-color: #1861f2; }

    /* Table */
    .tw-table-wrap { flex: 1; overflow-y: auto; overflow-x: auto; min-height: 0; }

    .tw-td-patient { min-width: 110px; }
    .tw-pt-name { font-weight: 500; color: #282c2f; white-space: nowrap; }
    .tw-pt-pid  { font-size: 11px; color: #64676a; }
    .tw-td-time { white-space: nowrap; font-variant-numeric: tabular-nums; color: #282c2f; }

    .tw-task-link {
      color: #1861f2; text-decoration: none; font-weight: 500;
    }
    .tw-task-link:hover { text-decoration: underline; }

    /* Status cell */
    .tw-status-cell { display: flex; align-items: center; gap: 4px; flex-wrap: nowrap; }

    /* Critical row accent */
    .tw-row-critical td:first-child { border-left: 3px solid #bc2426; }
    .tw-row-critical { background: #fff9f9 !important; }

    /* Badges */
    .tw-badge-critical  { background: #bc2426 !important; color: #f6f6f7 !important; }
    .tw-badge-new       { background: #ffd8ae !important; color: #282c2f !important; }
    .tw-badge-inprogress{ background: #bae0ff !important; color: #282c2f !important; }
    .tw-badge-completed { background: #94e4b3 !important; color: #282c2f !important; }
    .tw-badge-pending   { background: #ddddde !important; color: #282c2f !important; }

    /* Empty state */
    .tw-empty { padding: 24px; text-align: center; color: #64676a; font-size: 13px; }

    /* Footer */
    .tw-footer { flex-shrink: 0; }
    .tw-footer-count { font-size: 12px; color: #64676a; }
    .tw-footer-link { font-size: 12px; color: #1861f2; text-decoration: none; }
    .tw-footer-link:hover { text-decoration: underline; }
  `
})
export class TasksWidget {
  private ordersService = inject(OrdersService);

  scope        = signal<'unit' | 'patient'>('unit');
  assignment   = signal<Assignment>('unit');
  statusFilter = signal<string>('all');
  recordCount  = signal<number>(5);
  showCfg      = signal(false);

  recordOptions = [5, 10, 20, 999];

  assignOptions: { value: Assignment; label: string }[] = [
    { value: 'unit',       label: 'Whole unit' },
    { value: 'me',         label: 'Assigned to me' },
    { value: 'unassigned', label: 'Unassigned' },
  ];

  get allTasks(): DashTask[] { return this.ordersService.dashTasks(); }

  get filteredTasks(): DashTask[] {
    return this.allTasks
      .filter(t => this.scope() === 'unit' || t.patient === 'Anna Müller') // ASSUMPTION: patient view = first patient
      .filter(t => this.statusFilter() === 'all' || t.status === this.statusFilter());
  }

  get visibleTasks(): DashTask[] {
    return this.filteredTasks.slice(0, this.recordCount());
  }

  statusClass(s: string): string {
    const map: Record<string, string> = {
      'new':         'tw-badge-new',
      'in-progress': 'tw-badge-inprogress',
      'completed':   'tw-badge-completed',
      'pending':     'tw-badge-pending',
    };
    return map[s] ?? 'tw-badge-pending';
  }

  statusLabel(s: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress',
      'completed': 'Completed', 'pending': 'Pending',
    };
    return map[s] ?? s;
  }
}
