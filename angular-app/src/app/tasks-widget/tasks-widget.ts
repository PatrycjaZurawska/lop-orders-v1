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
      - Patient view shows tasks for a single fixed patient (Margaret Collins).
      - Critical rows sorted to top.
    -->
    <div class="tw-card">

      <!-- Card header + settings gear -->
      <div class="tw-header d-flex justify-content-between align-items-center px-3 pt-3 pb-2">
        <span class="tw-title">Tasks — Today</span>

        <div class="tw-cfg-wrap">
          <button class="tw-icon-btn" (click)="showCfg.set(!showCfg())" aria-label="Widget settings">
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
                         (change)="assignment.set('unit')">Whole unit
                </label>
                <label class="tw-cfg-radio">
                  <input type="radio" name="tw-asgn" value="me"
                         [checked]="assignment() === 'me'"
                         (change)="assignment.set('me')">Assigned to me
                </label>
                <label class="tw-cfg-radio">
                  <input type="radio" name="tw-asgn" value="unassigned"
                         [checked]="assignment() === 'unassigned'"
                         (change)="assignment.set('unassigned')">Unassigned
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="tw-table-wrap">
        <table class="tw-table">
          <thead>
            <tr>
              <th class="tw-th-time">Time <span class="tw-sort-arrow">↑</span></th>
              <th class="tw-th-patient">Patient</th>
              <th class="tw-th-status">Status</th>
              <th class="tw-th-task">Task</th>
              <th class="tw-th-unit">Executing unit</th>
              <th class="tw-th-assignedby">Assigned by</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of visibleTasks"
                [class.tw-row-critical]="t.severity === 'critical'">
              <td class="tw-td-time">{{ t.time }}</td>
              <td class="tw-td-patient">
                <div class="tw-pt-name">{{ t.patient }}</div>
                <div class="tw-pt-pid">{{ t.pid }}</div>
              </td>
              <td class="tw-td-status">
                <div class="tw-badges">
                  <span *ngIf="t.severity === 'critical'" class="tw-badge tw-badge-critical">Critical</span>
                  <span class="tw-badge" [class]="statusClass(t.status)">{{ statusLabel(t.status) }}</span>
                </div>
              </td>
              <td class="tw-td-task">{{ t.taskName }}</td>
              <td class="tw-td-unit">{{ t.unit || '—' }}</td>
              <td class="tw-td-assignedby">{{ t.assignedBy || '—' }}</td>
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
    :host { display: block; flex: 1; height: 100%; min-width: 0; }

    /* Card — matches OrdersWidget card style */
    .tw-card {
      height: 100%; display: flex; flex-direction: column; overflow: hidden;
      background: #fff; border-radius: 8px;
      box-shadow: 0 3px 6px rgba(48, 52, 55, 0.05);
    }

    /* Header */
    .tw-header { flex-shrink: 0; }
    .tw-title {
      font-family: Inter, sans-serif; font-size: 22px; font-weight: 400;
      line-height: 32px; color: #282c2f;
    }

    /* Settings gear button */
    .tw-cfg-wrap { position: relative; flex-shrink: 0; }
    .tw-icon-btn {
      width: 32px; height: 32px;
      display: inline-flex; align-items: center; justify-content: center;
      background: #f6f6f7; border: 1px solid #f6f6f7; border-radius: 6px;
      cursor: pointer; color: #64676a;
    }
    .tw-icon-btn:hover { background: #edeeee; }

    /* Config panel */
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
    .tw-table { width: 100%; border-collapse: collapse; font-size: 14px; color: #282c2f; }

    /* Table header — matches OrdersWidget */
    .tw-table thead tr { background: #f6f6f7; border-bottom: 1px solid #ddddde; }
    .tw-table th {
      padding: 8px 12px; font-size: 14px; font-weight: 500;
      color: #282c2f; text-align: left; white-space: nowrap; border: none;
    }
    .tw-sort-arrow { color: #64676a; font-size: 11px; margin-left: 2px; }

    /* Rows */
    .tw-table tbody tr { border-bottom: 1px solid #edeeee; }
    .tw-table tbody tr:hover { background: #f6f6f7; }
    .tw-table td { padding: 8px 12px; vertical-align: middle; border: none; }

    /* Critical row — Figma: 3px red left border */
    .tw-row-critical td:first-child { border-left: 3px solid #bc2426; padding-left: 9px; }
    .tw-row-critical { background: #fff8f8 !important; }

    /* Patient cell */
    .tw-pt-name { font-weight: 500; white-space: nowrap; }
    .tw-pt-pid  { font-size: 12px; color: #64676a; }

    /* Status badges — match Figma exactly (same as OrdersWidget) */
    .tw-badges { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .tw-badge {
      display: inline-flex; align-items: center;
      padding: 2px 10px; border-radius: 16px;
      font-size: 13px; font-weight: 500; white-space: nowrap;
      border: 1.5px solid transparent;
    }
    .tw-badge-critical  { background: #bc2426; color: #fff; border-color: #bc2426; }
    /* New — Figma: orange OUTLINE (transparent bg) */
    .tw-badge-new       { background: transparent; color: #c47900; border-color: #c47900; }
    .tw-badge-inprogress{ background: #bae0ff; color: #282c2f; border-color: #bae0ff; }
    .tw-badge-completed { background: #94e4b3; color: #282c2f; border-color: #94e4b3; }
    .tw-badge-pending   { background: #ddddde; color: #64676a; border-color: #ddddde; }

    /* Column widths */
    .tw-th-time, .tw-td-time         { min-width: 60px;  white-space: nowrap; font-variant-numeric: tabular-nums; }
    .tw-th-patient, .tw-td-patient   { min-width: 110px; }
    .tw-th-status, .tw-td-status     { min-width: 110px; }
    .tw-th-task, .tw-td-task         { min-width: 140px; }
    .tw-th-unit, .tw-td-unit         { min-width: 80px;  white-space: nowrap; }
    .tw-th-assignedby, .tw-td-assignedby { min-width: 120px; white-space: nowrap; }

    /* Empty state */
    .tw-empty { padding: 24px; text-align: center; color: #64676a; font-size: 13px; }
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
      .filter(t => this.scope() === 'unit' || t.patient === 'Margaret Collins') // ASSUMPTION: patient view = first patient
      .filter(t => this.statusFilter() === 'all' || t.status === this.statusFilter());
  }

  get visibleTasks(): DashTask[] {
    return this.filteredTasks
      .slice()
      .sort((a, b) => (a.severity === 'critical' ? 0 : 1) - (b.severity === 'critical' ? 0 : 1))
      .slice(0, this.recordCount());
  }

  statusClass(s: string): string {
    const map: Record<string, string> = {
      'new':         'tw-badge-new',
      'in-progress': 'tw-badge-inprogress',
      'completed':   'tw-badge-completed',
      'pending':     'tw-badge-pending',
    };
    return map[s] ?? '';
  }

  statusLabel(s: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress',
      'completed': 'Completed', 'pending': 'Pending',
    };
    return map[s] ?? s;
  }
}
