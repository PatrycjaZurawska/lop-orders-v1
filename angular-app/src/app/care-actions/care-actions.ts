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

export interface ScheduleTask {
  id: string;
  patient: string;
  pid: string;
  task: string;
  source: string;
  hour: number;
  minute: number;
  duration: number;  // minutes
  status: 'planned' | 'completed' | 'not-performed' | 'overdue';
  severity?: 'critical';
  ifNeeded?: boolean;
}

export interface SchedulePatient {
  name: string;
  pid: string;
  hasIfNeeded: boolean;
  severity?: 'critical';
}

export interface TaskRow {
  assigned: string;
  patient: string;
  pid: string;
  severity?: 'critical';
  task: string;
  source: string;
  sourceLabel: string;
  execution: string;
  status: 'new' | 'in-progress' | 'pending';
  unit: string;
  nurse: string;
  assignedBy: string;
}

export interface OrderRow {
  created: string;
  patient: string;
  pid: string;
  severity?: 'critical';
  orderType: string;
  orderName: string;
  status: 'new' | 'in-progress' | 'completed' | 'pending' | 'cancelled';
  tasks: string;
  deadline: string;
  unit: string;
  assignedTo: string;
  createdBy: string;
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

          <!-- Tabs: Orders, Tasks, Schedule -->
          <div class="ca-tabs-row px-3">
            <button type="button" class="ca-tab" [class.ca-tab-active]="activeTab==='orders'" (click)="setTab('orders')">
              <span class="ca-tab-label" [class.ca-tab-label-active]="activeTab==='orders'" [class.ca-tab-label-inactive]="activeTab!=='orders'">Orders</span>
              <div class="ca-tab-line" [class.ca-tab-line-active]="activeTab==='orders'" [class.ca-tab-line-inactive]="activeTab!=='orders'"></div>
            </button>
            <button type="button" class="ca-tab" [class.ca-tab-active]="activeTab==='tasks'" (click)="setTab('tasks')">
              <span class="ca-tab-label" [class.ca-tab-label-active]="activeTab==='tasks'" [class.ca-tab-label-inactive]="activeTab!=='tasks'">Tasks</span>
              <div class="ca-tab-line" [class.ca-tab-line-active]="activeTab==='tasks'" [class.ca-tab-line-inactive]="activeTab!=='tasks'"></div>
            </button>
            <button type="button" class="ca-tab" [class.ca-tab-active]="activeTab==='schedule'" (click)="setTab('schedule')">
              <span class="ca-tab-label" [class.ca-tab-label-active]="activeTab==='schedule'" [class.ca-tab-label-inactive]="activeTab!=='schedule'">Schedule</span>
              <div class="ca-tab-line" [class.ca-tab-line-active]="activeTab==='schedule'" [class.ca-tab-line-inactive]="activeTab!=='schedule'"></div>
            </button>
            <div class="ca-tab ca-tab-filler"></div>
          </div>

          <!-- Filter row 1: search + filter + chips + action buttons -->
          <div *ngIf="activeTab !== 'schedule'" class="d-flex align-items-center justify-content-between gap-2 px-3 py-2 flex-shrink-0 flex-wrap">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <input type="text" class="form-control form-control-sm ca-search"
                     placeholder="Søk" aria-label="Search" />
              <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Show filters">
                <span class="icon icon-filter icon-size-3"></span>
              </button>
              <ng-container *ngIf="activeTab === 'orders'">
                <span class="ca-chip ca-chip-gray">My orders</span>
                <span class="ca-chip ca-chip-green">
                  My open orders
                  <button type="button" class="chip-close" aria-label="Remove">×</button>
                </span>
                <span class="ca-chip ca-chip-gray">Referrals</span>
              </ng-container>
              <ng-container *ngIf="activeTab === 'tasks'">
                <span class="ca-chip ca-chip-gray">My tasks</span>
                <span class="ca-chip ca-chip-green">
                  My open tasks
                  <button type="button" class="chip-close" aria-label="Remove">×</button>
                </span>
                <span class="ca-chip ca-chip-gray">Referrals</span>
              </ng-container>
            </div>
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              <button type="button" class="btn btn-secondary btn-sm">Clear filters</button>
              <button type="button" class="btn btn-primary btn-sm">+ New order</button>
            </div>
          </div>

          <!-- Filter row 2: view chips + count + icons -->
          <div *ngIf="activeTab !== 'schedule'" class="d-flex align-items-center justify-content-between gap-2 px-3 pb-2 flex-shrink-0 flex-wrap">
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
              <span class="ca-order-count">{{ activeTab === 'tasks' ? '28 rivä' : '28 orders' }}</span>
              <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Print">
                <span class="icon icon-printer icon-size-3"></span>
              </button>
              <div class="ca-col-config-wrapper">
                <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Configure columns"
                        (click)="showColumnConfig = !showColumnConfig">
                  <span class="icon icon-settings icon-size-3"></span>
                </button>
                <div class="ca-col-config-panel" *ngIf="showColumnConfig">
                  <div class="ca-col-config-title">Visible columns</div>
                  <div *ngFor="let col of columnDefs" class="ca-col-config-item"
                       (click)="toggleColumn(col.key)">
                    <input type="checkbox" [checked]="visibleColumns[col.key]" readonly
                           class="form-check-input" style="pointer-events:none" />
                    <span>{{ col.label }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Orders table — Spine .table, no .table-striped = all-white rows -->
          <div class="ca-table-scroll" *ngIf="activeTab === 'orders'">
            <table class="table mb-0" style="table-layout:auto">
              <thead>
                <tr>
                  <th *ngIf="visibleColumns['created']" scope="col">Created</th>
                  <th *ngIf="visibleColumns['patient']" scope="col">Patient</th>
                  <th *ngIf="visibleColumns['orderType']" scope="col">Order type</th>
                  <th *ngIf="visibleColumns['orderName']" scope="col">Order name</th>
                  <th *ngIf="visibleColumns['tasks']" scope="col">Tasks status</th>
                  <th *ngIf="visibleColumns['status']" scope="col">Order status</th>
                  <th *ngIf="visibleColumns['deadline']" scope="col">Deadline</th>
                  <th *ngIf="visibleColumns['unit']" scope="col">Executing unit</th>
                  <th *ngIf="visibleColumns['assignedTo']" scope="col">Assigned to</th>
                  <th *ngIf="visibleColumns['createdBy']" scope="col">Created by</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let order of orders; let i = index"
                    [class.ca-row-critical]="order.severity === 'critical'"
                    [class.ca-row-critical-last]="order.severity === 'critical' && !orders[i+1]?.severity">
                  <td *ngIf="visibleColumns['created']">{{ order.created }}</td>
                  <td *ngIf="visibleColumns['patient']" class="ca-td-patient">
                    <div class="ca-patient-name">{{ order.patient }}</div>
                    <div class="ca-patient-pid">{{ order.pid }}</div>
                  </td>
                  <td *ngIf="visibleColumns['orderType']">{{ order.orderType }}</td>
                  <td *ngIf="visibleColumns['orderName']">{{ order.orderName }}</td>
                  <td *ngIf="visibleColumns['tasks']"><strong>{{ order.tasks }}</strong> tasks completed <span class="ca-info">&#9432;</span></td>
                  <td *ngIf="visibleColumns['status']" class="ca-td-status">
                    <div class="ca-status-inner">
                      <span *ngIf="order.severity === 'critical'"
                            class="badge ca-badge-critical me-1">Critical</span>
                      <span class="badge" [class]="'badge ' + statusBadgeClass(order.status)">
                        {{ statusLabel(order.status) }}
                      </span>
                    </div>
                  </td>
                  <td *ngIf="visibleColumns['deadline']">{{ order.deadline }}</td>
                  <td *ngIf="visibleColumns['unit']">
                    <select class="form-select form-select-sm ca-unit-select">
                      <option>{{ order.unit }}</option>
                    </select>
                  </td>
                  <td *ngIf="visibleColumns['assignedTo']">{{ order.assignedTo }}</td>
                  <td *ngIf="visibleColumns['createdBy']">{{ order.createdBy }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Tasks table -->
          <div class="ca-table-scroll" *ngIf="activeTab === 'tasks'">
            <table class="table mb-0" style="table-layout:auto">
              <thead>
                <tr>
                  <th scope="col">Assigned</th>
                  <th scope="col">Patient</th>
                  <th scope="col">Task</th>
                  <th scope="col">Source</th>
                  <th scope="col">Execution</th>
                  <th scope="col">Status</th>
                  <th scope="col">Executing unit</th>
                  <th scope="col">Responsible nurse</th>
                  <th scope="col">Assigned by</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let t of taskRows; let i = index"
                    [class.ca-row-critical]="t.severity === 'critical'"
                    [class.ca-row-critical-last]="t.severity === 'critical' && !taskRows[i+1]?.severity">
                  <td>{{ t.assigned }}</td>
                  <td class="ca-td-patient">
                    <div class="ca-patient-name">{{ t.patient }}</div>
                    <div class="ca-patient-pid">{{ t.pid }}</div>
                  </td>
                  <td>{{ t.task }}</td>
                  <td>
                    <a href="#" class="ca-source-link" (click)="$event.preventDefault()">{{ t.sourceLabel }}</a>
                    <span class="ca-info ms-1" title="Source info">&#9432;</span>
                  </td>
                  <td class="ca-execution">{{ t.execution }}</td>
                  <td class="ca-td-status">
                    <div class="ca-status-inner">
                      <span *ngIf="t.severity === 'critical'" class="badge ca-badge-critical me-1">Critical</span>
                      <span class="badge" [class]="'badge ' + statusBadgeClass(t.status)">
                        {{ statusLabel(t.status) }}
                      </span>
                    </div>
                  </td>
                  <td>
                    <select class="form-select form-select-sm ca-unit-select">
                      <option>{{ t.unit }}</option>
                    </select>
                  </td>
                  <td>{{ t.nurse }}</td>
                  <td>{{ t.assignedBy }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- ===== SCHEDULE VIEW ===== -->
          <div class="ca-schedule" *ngIf="activeTab === 'schedule'">

            <!-- Toolbar: view toggle + day nav + legend -->
            <div class="ca-sched-toolbar">
              <!-- Spine-style segmented control -->
              <div class="ca-sched-toggle" role="group" aria-label="View mode">
                <button type="button" class="ca-sched-toggle-btn"
                        [class.ca-sched-toggle-active]="schedView==='unit'"
                        (click)="schedView='unit'">Unit view</button>
                <button type="button" class="ca-sched-toggle-btn"
                        [class.ca-sched-toggle-active]="schedView==='patient'"
                        (click)="setPatientView()">Patient view</button>
              </div>
              <!-- Day navigation -->
              <div class="ca-sched-daynav">
                <button type="button" class="btn btn-secondary btn-sm ca-sched-nav-btn" (click)="prevSchedDay()" aria-label="Previous day">&#8249;</button>
                <span class="ca-sched-date">{{ formatSchedDate(schedDate) }}</span>
                <button type="button" class="btn btn-secondary btn-sm ca-sched-nav-btn" (click)="nextSchedDay()" aria-label="Next day">&#8250;</button>
                <button type="button" class="btn btn-secondary btn-sm ms-2" (click)="goSchedToday()">Today</button>
              </div>
              <div class="ca-sched-legend">
                <span class="ca-sched-legend-item"><span class="ca-sched-legend-dot" style="background:#deeeff;border:2px solid #1861f2;border-radius:50%"></span>Planned</span>
                <span class="ca-sched-legend-item"><span class="ca-sched-legend-dot" style="background:#2e9e6a;border:2px solid #2e9e6a;border-radius:50%"></span>Completed</span>
                <span class="ca-sched-legend-item"><span class="ca-sched-legend-dot" style="background:#fff;border:2px solid #a0a4a8;border-radius:50%"></span>Not performed</span>
                <span class="ca-sched-legend-item"><span class="ca-sched-legend-dot" style="background:#bc2426;border:2px solid #bc2426;border-radius:50%"></span>Overdue</span>
                <span class="ca-sched-legend-item"><span class="ca-sched-legend-dot" style="background:#edeeee;border:1px dashed #a0a4a8;border-radius:50%"></span>If needed</span>
              </div>
            </div>

            <!-- Patient selector (patient view) -->
            <div class="ca-sched-patient-header" *ngIf="schedView==='patient'">
              <label style="font-size:14px;font-weight:500;white-space:nowrap">Patient:</label>
              <select class="form-select form-select-sm" style="max-width:240px"
                      [value]="selectedPatientPid"
                      (change)="selectedPatientPid = $any($event.target).value">
                <option *ngFor="let p of schedPatients" [value]="p.pid">{{ p.name }} — {{ p.pid }}</option>
              </select>
              <span *ngIf="getSelectedPatient()?.severity === 'critical'" class="badge ca-badge-critical ms-2">Critical</span>
              <span *ngIf="getSelectedPatient()?.hasIfNeeded" class="ca-if-needed-tag ms-2">(vid behov)</span>
            </div>

            <!-- Timeline grid (Observations-style: dot markers per task row, grouped by patient) -->
            <div class="ca-sched-grid-wrapper">
              <!-- Sticky hour header -->
              <div class="ca-sched-header">
                <div class="ca-sched-label-col" style="display:flex;align-items:center;width:240px;min-width:240px">
                  <span style="font-size:11px;font-weight:600;color:#64676a;text-transform:uppercase;letter-spacing:0.5px">
                    {{ schedView === 'unit' ? 'Unit 2102Y' : 'Patient' }}
                  </span>
                </div>
                <div class="ca-sched-hours">
                  <div class="ca-sched-hour-label" *ngFor="let h of schedHours">{{ formatHour(h) }}</div>
                </div>
              </div>
              <!-- Patient groups -->
              <div class="ca-sched-body" [style.--now-left]="nowLineCssPx()">
                <!-- Single now-line spanning the full body height -->
                <div class="ca-sched-body-now-line" *ngIf="isSchedToday()"></div>
                <ng-container *ngFor="let patient of visibleSchedPatients">

                  <!-- Patient group header row -->
                  <div class="ca-sched-patient-group-row"
                       (click)="togglePatientGroup(patient.pid)">
                    <div class="ca-sched-group-label"
                         [class.ca-sched-critical-accent]="patient.severity === 'critical'">
                      <span class="ca-sched-chevron">{{ expandedPatients[patient.pid] ? '&#9660;' : '&#9658;' }}</span>
                      <div style="min-width:0;flex:1;overflow:hidden">
                        <div class="ca-patient-name" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ patient.name }}</div>
                        <div style="display:flex;align-items:center;gap:4px;min-width:0">
                          <div class="ca-patient-pid" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0">{{ patient.pid }}</div>
                          <span *ngIf="patient.hasIfNeeded" class="ca-if-needed-tag">vid behov</span>
                        </div>
                      </div>
                      <span *ngIf="patient.severity === 'critical'" class="badge ca-badge-critical" style="font-size:10px;flex-shrink:0">Critical</span>
                    </div>
                    <div class="ca-sched-lane ca-sched-group-lane">
                      <div class="ca-sched-gridline" *ngFor="let h of schedHours; let hi = index" [style.left.px]="hi * hourWidth"></div>
                    </div>
                  </div>

                  <!-- Task sub-rows -->
                  <ng-container *ngIf="expandedPatients[patient.pid]">
                    <div class="ca-sched-task-row" *ngFor="let task of getPatientSchedTasks(patient.pid)">
                      <div class="ca-sched-task-label">
                        <span class="ca-sched-task-row-name">{{ task.task }}</span>
                        <span class="ca-sched-task-row-source">{{ task.source }}</span>
                      </div>
                      <div class="ca-sched-lane">
                        <div class="ca-sched-gridline" *ngFor="let h of schedHours; let hi = index" [style.left.px]="hi * hourWidth"></div>
                        <div class="ca-sched-dot-wrapper"
                             [style.left.px]="taskLeft(task)"
                             [title]="task.task + ' — ' + formatTime(task.hour, task.minute) + ' — ' + schedStatusLabel(task.status)"
                             (click)="openExecPanel(task)">
                          <div class="ca-sched-dot"
                               [class.ca-dot-planned]="task.status==='planned'"
                               [class.ca-dot-completed]="task.status==='completed'"
                               [class.ca-dot-not-performed]="task.status==='not-performed'"
                               [class.ca-dot-overdue]="task.status==='overdue'">
                            <span *ngIf="task.status==='completed'" class="ca-dot-icon">✓</span>
                            <span *ngIf="task.status==='overdue'" class="ca-dot-icon">!</span>
                            <span *ngIf="task.status==='not-performed'" class="ca-dot-icon">✕</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <!-- If-needed sub-row -->
                    <div class="ca-sched-task-row ca-sched-if-needed-task-row"
                         *ngIf="getPatientIfNeededTasks(patient.pid).length > 0">
                      <div class="ca-sched-task-label">
                        <span class="ca-sched-task-row-name" style="font-style:italic;color:#64676a">If needed (vid behov)</span>
                      </div>
                      <div class="ca-sched-lane" style="display:flex;align-items:center;padding:0 10px;gap:6px;overflow:hidden">
                        <span class="ca-sched-if-needed-chip" *ngFor="let t of getPatientIfNeededTasks(patient.pid)">{{ t.task }}</span>
                      </div>
                    </div>
                  </ng-container>

                </ng-container>
              </div>
            </div>

            <!-- Task execution panel -->
            <div class="ca-exec-overlay" *ngIf="activeSchedTask" (click)="closeExecPanel()">
              <div class="ca-exec-panel" (click)="$event.stopPropagation()">
                <button class="ca-exec-close" (click)="closeExecPanel()" aria-label="Close">×</button>
                <div class="ca-exec-patient-banner">
                  <strong>{{ activeSchedTask!.patient }}</strong>
                  <span class="ca-exec-pid ms-2">{{ activeSchedTask!.pid }}</span>
                  <span *ngIf="activeSchedTask!.severity === 'critical'" class="badge ca-badge-critical ms-2">Critical</span>
                </div>
                <div class="ca-exec-task-name">{{ activeSchedTask!.task }}</div>
                <div class="ca-exec-meta">{{ activeSchedTask!.source }} &middot; {{ formatTime(activeSchedTask!.hour, activeSchedTask!.minute) }}</div>
                <div class="ca-exec-status-current">
                  Status:
                  <span class="badge"
                        [class.ca-badge-inprogress]="activeSchedTask!.status==='planned'"
                        [class.ca-badge-completed]="activeSchedTask!.status==='completed'"
                        [class.ca-badge-cancelled]="activeSchedTask!.status==='not-performed'"
                        [class.ca-badge-critical]="activeSchedTask!.status==='overdue'">
                    {{ schedStatusLabel(activeSchedTask!.status) }}
                  </span>
                </div>
                <hr class="my-2"/>
                <div class="ca-exec-actions">
                  <button type="button" class="btn btn-primary btn-sm" (click)="markSchedTask('completed')">&#10003; Mark as performed</button>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="markSchedTask('not-performed')">&#10007; Not performed</button>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="closeExecPanel()">Cancel</button>
                </div>
                <input type="text" class="form-control form-control-sm mt-2" placeholder="Add comment (optional)" />
              </div>
            </div>

          </div>
          <!-- ===== END SCHEDULE VIEW ===== -->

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

    /* Critical row — left accent bar + group separator after last critical row */
    .ca-row-critical td:first-child { border-left: 3px solid #bc2426; }
    .ca-row-critical-last td { border-bottom: 2px solid #e8c0c0 !important; }

    /* Patient cell — two lines */
    .ca-td-patient { white-space: normal !important; vertical-align: middle !important; }
    .ca-patient-name { font-weight: 500; font-size: 16px; line-height: 24px; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ca-patient-pid  { font-size: 14px; line-height: 20px; color: #64676a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Status cell — vertical-align only on the td; flex lives in the inner wrapper */
    .ca-td-status { vertical-align: middle !important; }
    .ca-status-inner { display: flex; align-items: center; gap: 4px; }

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

    /* Source link in Tasks table */
    .ca-source-link { color: #1861f2; text-decoration: none; font-size: 14px; }
    .ca-source-link:hover { text-decoration: underline; }

    /* Execution schedule text */
    .ca-execution { font-size: 14px; color: #282c2f; white-space: nowrap; }

    /* ---- Column configurator panel ---- */
    .ca-col-config-wrapper { position: relative; }
    .ca-col-config-panel {
      position: absolute; right: 0; top: calc(100% + 4px); z-index: 200;
      background: #fff; border: 1px solid #cbcccd; border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.12); padding: 8px 0; min-width: 180px;
    }
    .ca-col-config-title {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
      color: #64676a; text-transform: uppercase; letter-spacing: 0.5px;
      padding: 4px 12px 8px;
    }
    .ca-col-config-item {
      display: flex; align-items: center; gap: 8px;
      padding: 6px 12px; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
    }
    .ca-col-config-item:hover { background: #f6f6f7; }

    /* ======================================================
       SCHEDULE VIEW
       ====================================================== */
    .ca-schedule { flex: 1; overflow: hidden; display: flex; flex-direction: column; }

    /* Spine-style segmented toggle (Unit / Patient view) */
    .ca-sched-toggle {
      display: inline-flex; border: 1px solid #cbcccd; border-radius: 8px;
      overflow: hidden; flex-shrink: 0; height: 32px;
    }
    .ca-sched-toggle-btn {
      padding: 0 16px; height: 32px; border: none; background: #fff;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      color: #64676a; cursor: pointer; white-space: nowrap;
      transition: background 0.12s, color 0.12s;
    }
    .ca-sched-toggle-btn + .ca-sched-toggle-btn { border-left: 1px solid #cbcccd; }
    .ca-sched-toggle-btn:hover:not(.ca-sched-toggle-active) { background: #f6f6f7; }
    .ca-sched-toggle-active { background: #1861f2 !important; color: #fff !important; font-weight: 500; }

    /* Nav prev/next buttons */
    .ca-sched-nav-btn { width: 32px; padding: 0; font-size: 20px; line-height: 1; text-align: center; }

    /* Toolbar */
    .ca-sched-toolbar {
      display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
      padding: 8px 12px; border-top: 1px solid #cbcccd; flex-shrink: 0;
      background: #fafafa;
    }
    .ca-sched-daynav { display: flex; align-items: center; gap: 6px; }
    .ca-sched-date {
      font-family: 'Inter', sans-serif; font-size: 15px; font-weight: 600;
      color: #282c2f; min-width: 180px; text-align: center;
    }
    .ca-sched-legend { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-left: auto; }
    .ca-sched-legend-item {
      display: flex; align-items: center; gap: 5px;
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
    }
    .ca-sched-legend-dot { width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0; }

    /* Patient selector (patient view) */
    .ca-sched-patient-header {
      display: flex; align-items: center; gap: 8px; flex-shrink: 0;
      padding: 8px 12px; background: #f0f5ff; border-bottom: 1px solid #cbcccd;
    }

    /* Grid wrapper: horizontal+vertical scroll */
    .ca-sched-grid-wrapper { flex: 1; overflow: auto; position: relative; }

    /* Sticky hour header */
    .ca-sched-header {
      display: flex; position: sticky; top: 0; z-index: 50;
      background: #f6f6f7; border-bottom: 2px solid #cbcccd;
    }
    .ca-sched-label-col {
      width: 200px; min-width: 200px; flex-shrink: 0;
      padding: 6px 12px; border-right: 1px solid #cbcccd;
    }
    .ca-sched-hours { display: flex; }
    .ca-sched-hour-label {
      width: 72px; min-width: 72px; flex-shrink: 0;
      padding-left: 4px; border-right: 1px solid #edeeee;
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
      height: 32px; line-height: 32px;
    }

    /* Body */
    .ca-sched-body { display: flex; flex-direction: column; position: relative; }

    /* Single now-line spanning full body height */
    .ca-sched-body-now-line {
      position: absolute;
      top: 0; bottom: 0;
      left: calc(240px + var(--now-left, 0px));
      width: 2px;
      background: #bc2426;
      z-index: 15;
      pointer-events: none;
    }
    .ca-sched-body-now-line::before {
      content: '';
      position: absolute; top: 0; left: -4px;
      width: 10px; height: 10px;
      border-radius: 50%; background: #bc2426;
    }

    /* Patient group header row */
    .ca-sched-patient-group-row {
      display: flex; min-height: 56px; height: auto; border-bottom: 1px solid #cbcccd;
      cursor: pointer;
    }
    .ca-sched-patient-group-row:hover .ca-sched-group-lane { background: rgba(24,97,242,0.04); }
    .ca-sched-group-label {
      width: 240px; min-width: 240px; flex-shrink: 0;
      display: flex; align-items: center; gap: 6px;
      padding: 6px 10px; border-right: 1px solid #cbcccd;
      background: #f6f6f7; position: sticky; left: 0; z-index: 30;
      overflow: hidden;
    }
    .ca-sched-group-lane { background: #f9fafb; }
    .ca-sched-chevron { font-size: 10px; color: #64676a; flex-shrink: 0; align-self: center; }
    .ca-sched-critical-accent { border-left: 3px solid #bc2426; padding-left: 7px !important; }
    .ca-if-needed-tag { font-size: 11px; font-style: italic; color: #64676a; white-space: nowrap; }

    /* Task sub-rows */
    .ca-sched-task-row {
      display: flex; min-height: 40px; height: auto; border-bottom: 1px solid #f0f0f1; align-items: stretch;
    }
    .ca-sched-task-row:hover { background: #fafbfc; }
    .ca-sched-if-needed-task-row { background: #fafafa !important; }
    .ca-sched-task-label {
      width: 240px; min-width: 240px; flex-shrink: 0;
      display: flex; flex-direction: column; justify-content: center;
      padding: 2px 10px 2px 28px;
      background: #fff; position: sticky; left: 0; z-index: 25;
      border-right: 1px solid #cbcccd; overflow: hidden;
    }
    .ca-sched-task-row-name { font-size: 13px; font-weight: 500; color: #282c2f; line-height: 1.3; white-space: normal; word-break: break-word; }
    .ca-sched-task-row-source { font-size: 11px; color: #64676a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Timeline lane */
    .ca-sched-lane { position: relative; flex: 1; overflow: hidden; }

    /* Grid lines */
    .ca-sched-gridline { position: absolute; top: 0; bottom: 0; width: 1px; background: #edeeee; }

    /* Old per-lane now-line removed — replaced by .ca-sched-body-now-line */

    /* Dot markers */
    .ca-sched-dot-wrapper {
      position: absolute; top: 50%; transform: translate(-50%, -50%);
      cursor: pointer; z-index: 10;
    }
    .ca-sched-dot {
      width: 20px; height: 20px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid transparent;
      transition: transform 0.1s, box-shadow 0.1s;
    }
    .ca-sched-dot-wrapper:hover .ca-sched-dot {
      transform: scale(1.3); box-shadow: 0 2px 8px rgba(0,0,0,0.22);
    }
    .ca-dot-icon { font-size: 10px; color: #fff; line-height: 1; font-style: normal; }
    .ca-dot-planned       { background: #deeeff; border-color: #1861f2; }
    .ca-dot-completed     { background: #2e9e6a; border-color: #2e9e6a; }
    .ca-dot-not-performed { background: #fff;    border-color: #a0a4a8; }
    .ca-dot-overdue       { background: #bc2426; border-color: #bc2426; }

    /* If-needed chips */
    .ca-sched-if-needed-chip {
      font-size: 11px; color: #64676a; background: #f6f6f7;
      border: 1px dashed #a0a4a8; border-radius: 12px; padding: 1px 8px;
      white-space: nowrap; flex-shrink: 0;
    }

    /* Execution panel overlay */
    .ca-exec-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.32); z-index: 1000;
      display: flex; align-items: center; justify-content: center;
    }
    .ca-exec-panel {
      background: #fff; border-radius: 12px; padding: 22px 26px;
      width: 420px; max-width: 92vw;
      box-shadow: 0 8px 32px rgba(0,0,0,0.22); position: relative;
    }
    .ca-exec-patient-banner {
      background: #f0f5ff; border-radius: 8px; padding: 10px 14px;
      display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 14px;
    }
    .ca-exec-patient-banner strong { font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f; }
    .ca-exec-pid { font-size: 13px; color: #64676a; font-family: 'Inter', sans-serif; }
    .ca-exec-task-name { font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 600; color: #282c2f; margin-bottom: 4px; }
    .ca-exec-meta { font-family: 'Inter', sans-serif; font-size: 14px; color: #64676a; margin-bottom: 10px; }
    .ca-exec-status-current { font-size: 13px; color: #64676a; font-family: 'Inter', sans-serif; margin-bottom: 4px; }
    .ca-exec-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .ca-exec-close {
      position: absolute; top: 14px; right: 18px;
      background: none; border: none; font-size: 22px; color: #64676a; cursor: pointer; line-height: 1;
    }
    .ca-exec-close:hover { color: #282c2f; }
  `
})
export class CareActions {
  activeTab = 'orders';
  showColumnConfig = false;

  // ---- Schedule state ----
  schedView: 'unit' | 'patient' = 'unit';
  schedDate: Date = new Date();
  schedHours: number[] = [6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21];
  schedStartHour = 6;
  hourWidth = 72;
  selectedPatientPid = '123455-9001';
  activeSchedTask: ScheduleTask | null = null;
  expandedPatients: Record<string, boolean> = {
    '123455-9001': true,
    '123456-9002': true,
    '123457-9003': true,
    '123458-9004': true,
    '123459-9005': true,
    '123460-9006': true,
  };

  togglePatientGroup(pid: string): void {
    this.expandedPatients[pid] = !this.expandedPatients[pid];
  }

  schedPatients: SchedulePatient[] = [
    { name: 'Anna Müller',    pid: '123455-9001', hasIfNeeded: true,  severity: 'critical' },
    { name: 'Lars Hansen',    pid: '123456-9002', hasIfNeeded: false, severity: 'critical' },
    { name: 'Annika Müller',  pid: '123457-9003', hasIfNeeded: true  },
    { name: 'Matteo Bianchi', pid: '123458-9004', hasIfNeeded: false },
    { name: 'Klara Svensson', pid: '123459-9005', hasIfNeeded: false },
    { name: 'Clara Hoffmann', pid: '123460-9006', hasIfNeeded: false },
  ];

  schedTasks: ScheduleTask[] = [
    // Anna Müller (critical)
    { id:'s1',  patient:'Anna Müller',    pid:'123455-9001', task:'Morning Medication',      source:'Order 213',    hour:7,  minute:0,  duration:20, status:'completed',     severity:'critical' },
    { id:'s2',  patient:'Anna Müller',    pid:'123455-9001', task:'Blood Pressure Check',    source:'Care Plan',    hour:10, minute:0,  duration:15, status:'completed',     severity:'critical' },
    { id:'s3',  patient:'Anna Müller',    pid:'123455-9001', task:'IV Antibiotics',          source:'Order 213',    hour:14, minute:0,  duration:30, status:'planned',       severity:'critical' },
    { id:'s4',  patient:'Anna Müller',    pid:'123455-9001', task:'Evening Medication',      source:'Order 213',    hour:19, minute:0,  duration:20, status:'planned',       severity:'critical' },
    { id:'s5',  patient:'Anna Müller',    pid:'123455-9001', task:'Pain Medication (PRN)',   source:'Order 215',    hour:0,  minute:0,  duration:15, status:'planned', severity:'critical', ifNeeded:true },
    // Lars Hansen (critical)
    { id:'s6',  patient:'Lars Hansen',    pid:'123456-9002', task:'Administer Injection',    source:'Order 214',    hour:8,  minute:0,  duration:15, status:'overdue',       severity:'critical' },
    { id:'s7',  patient:'Lars Hansen',    pid:'123456-9002', task:'Wound Dressing',          source:'Nursing task', hour:12, minute:0,  duration:25, status:'not-performed', severity:'critical' },
    { id:'s8',  patient:'Lars Hansen',    pid:'123456-9002', task:'Observation Round',       source:'Care Plan',    hour:16, minute:0,  duration:20, status:'planned',       severity:'critical' },
    { id:'s9',  patient:'Lars Hansen',    pid:'123456-9002', task:'Night Medication',        source:'Order 214',    hour:21, minute:0,  duration:15, status:'planned',       severity:'critical' },
    // Annika Müller
    { id:'s10', patient:'Annika Müller',  pid:'123457-9003', task:'Morning Care',            source:'Nursing task', hour:7,  minute:30, duration:30, status:'completed' },
    { id:'s11', patient:'Annika Müller',  pid:'123457-9003', task:'Physiotherapy',           source:'Order 217',    hour:11, minute:0,  duration:45, status:'completed' },
    { id:'s12', patient:'Annika Müller',  pid:'123457-9003', task:'Afternoon Medication',    source:'Order 217',    hour:15, minute:0,  duration:20, status:'planned'   },
    { id:'s13', patient:'Annika Müller',  pid:'123457-9003', task:'Anti-nausea (PRN)',       source:'Order 218',    hour:0,  minute:0,  duration:10, status:'planned', ifNeeded:true },
    // Matteo Bianchi
    { id:'s14', patient:'Matteo Bianchi', pid:'123458-9004', task:'Blood Test',              source:'Order 219',    hour:9,  minute:0,  duration:20, status:'completed' },
    { id:'s15', patient:'Matteo Bianchi', pid:'123458-9004', task:'Doctor Round',            source:'Care Plan',    hour:11, minute:30, duration:30, status:'completed' },
    { id:'s16', patient:'Matteo Bianchi', pid:'123458-9004', task:'IV Fluids',               source:'Order 219',    hour:14, minute:30, duration:60, status:'planned'   },
    { id:'s17', patient:'Matteo Bianchi', pid:'123458-9004', task:'Evening Observation',     source:'Nursing task', hour:18, minute:0,  duration:20, status:'planned'   },
    // Klara Svensson
    { id:'s18', patient:'Klara Svensson', pid:'123459-9005', task:'Morning Round',           source:'Care Plan',    hour:8,  minute:30, duration:20, status:'completed' },
    { id:'s19', patient:'Klara Svensson', pid:'123459-9005', task:'Discharge Prep',          source:'Order 220',    hour:13, minute:0,  duration:45, status:'planned'   },
    { id:'s20', patient:'Klara Svensson', pid:'123459-9005', task:'Final Medication Check',  source:'Order 220',    hour:17, minute:0,  duration:15, status:'planned'   },
    // Clara Hoffmann
    { id:'s21', patient:'Clara Hoffmann', pid:'123460-9006', task:'Post-op Check',           source:'Order 221',    hour:6,  minute:30, duration:20, status:'completed' },
    { id:'s22', patient:'Clara Hoffmann', pid:'123460-9006', task:'Pain Assessment',         source:'Nursing task', hour:10, minute:30, duration:15, status:'overdue'   },
    { id:'s23', patient:'Clara Hoffmann', pid:'123460-9006', task:'Rehab Exercise',          source:'Order 221',    hour:14, minute:0,  duration:40, status:'planned'   },
    { id:'s24', patient:'Clara Hoffmann', pid:'123460-9006', task:'Evening Observation',     source:'Care Plan',    hour:20, minute:0,  duration:20, status:'planned'   },
  ];

  get visibleSchedPatients(): SchedulePatient[] {
    if (this.schedView === 'unit') return this.schedPatients;
    return this.schedPatients.filter(p => p.pid === this.selectedPatientPid);
  }

  getSelectedPatient(): SchedulePatient | undefined {
    return this.schedPatients.find(p => p.pid === this.selectedPatientPid);
  }

  getPatientSchedTasks(pid: string): ScheduleTask[] {
    return this.schedTasks.filter(t => t.pid === pid && !t.ifNeeded);
  }

  getPatientIfNeededTasks(pid: string): ScheduleTask[] {
    return this.schedTasks.filter(t => t.pid === pid && t.ifNeeded === true);
  }

  taskLeft(task: ScheduleTask): number {
    return (task.hour - this.schedStartHour) * this.hourWidth + (task.minute / 60) * this.hourWidth;
  }

  taskWidth(task: ScheduleTask): number {
    return Math.max((task.duration / 60) * this.hourWidth, 58);
  }

  nowLineCssPx(): string {
    return this.nowLineLeft() + 'px';
  }

  nowLineLeft(): number {
    const now = new Date();
    return (now.getHours() - this.schedStartHour) * this.hourWidth + (now.getMinutes() / 60) * this.hourWidth;
  }

  isSchedToday(): boolean {
    return this.schedDate.toDateString() === new Date().toDateString();
  }

  formatSchedDate(d: Date): string {
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  formatHour(h: number): string {
    return `${h.toString().padStart(2,'0')}:00`;
  }

  formatTime(h: number, m: number): string {
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`;
  }

  prevSchedDay(): void { const d = new Date(this.schedDate); d.setDate(d.getDate()-1); this.schedDate = d; }
  nextSchedDay(): void { const d = new Date(this.schedDate); d.setDate(d.getDate()+1); this.schedDate = d; }
  goSchedToday(): void { this.schedDate = new Date(); }

  setPatientView(): void {
    this.schedView = 'patient';
    if (!this.selectedPatientPid && this.schedPatients.length > 0) {
      this.selectedPatientPid = this.schedPatients[0].pid;
    }
  }

  openExecPanel(task: ScheduleTask): void { this.activeSchedTask = { ...task }; }
  closeExecPanel(): void { this.activeSchedTask = null; }

  markSchedTask(newStatus: 'completed' | 'not-performed' | 'overdue'): void {
    if (!this.activeSchedTask) return;
    const t = this.schedTasks.find(x => x.id === this.activeSchedTask!.id);
    if (t) t.status = newStatus;
    this.closeExecPanel();
  }

  schedStatusLabel(status: string): string {
    return ({ planned:'Planned', completed:'Completed', 'not-performed':'Not performed', overdue:'Overdue' } as Record<string,string>)[status] ?? status;
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.showColumnConfig = false;
  }

  taskRows: TaskRow[] = [
    { assigned: '20.2.2024 11:35', patient: 'Anna Müller',    pid: '123455-9001', severity: 'critical', task: 'Prepare Medication',   source: 'order',   sourceLabel: 'Order 213',    execution: 'Every other day at 13:30', status: 'new',         unit: '2102Y', nurse: 'Sonja Weber',    assignedBy: 'Dr. Erik Lund'    },
    { assigned: '20.2.2024 11:35', patient: 'Anna Müller',    pid: '123455-9001', severity: 'critical', task: 'Give Medication',       source: 'plan',    sourceLabel: 'Care Plan',    execution: 'Every other day at 13:30', status: 'new',         unit: '2102Y', nurse: 'Sonja Weber',    assignedBy: 'Dr. Erik Lund'    },
    { assigned: '21.2.2024 09:00', patient: 'Markus Schmidt', pid: '123456-9002', severity: 'critical', task: 'Administer Injection',  source: 'nursing', sourceLabel: 'Nursing task', execution: 'Daily at 10:00',           status: 'pending',     unit: '2103Y', nurse: 'Julia Fischer',  assignedBy: 'Dr. Anna Becker'  },
    { assigned: '20.2.2024 11:35', patient: 'Anna Müller',    pid: '123455-9001',                       task: 'Prepare Medication',   source: 'nursing', sourceLabel: 'Nursing task', execution: 'Every other day at 13:30', status: 'in-progress', unit: '2102Y', nurse: 'Sonja Weber',    assignedBy: 'Dr. Erik Lund'    },
    { assigned: '23.2.2024 14:30', patient: 'Felix Bauer',    pid: '123458-9004',                       task: 'Change Dressings',     source: 'nursing', sourceLabel: 'Nursing task', execution: 'Every four hours',         status: 'in-progress', unit: '2105Y', nurse: 'Miriam Hoffmann',assignedBy: 'Dr. Lisa Krug'    },
    { assigned: '22.2.2024 08:15', patient: 'Laura Klein',    pid: '123457-9003',                       task: 'Monitor Vital Signs',  source: 'nursing', sourceLabel: 'Nursing task', execution: 'Every four hours',         status: 'in-progress', unit: '2104Y', nurse: 'Peter Schneider',assignedBy: 'Dr. Hans Meyer'   },
  ];

  columnDefs = [
    { key: 'created',    label: 'Created date' },
    { key: 'patient',    label: 'Patient' },
    { key: 'orderType',  label: 'Order type' },
    { key: 'orderName',  label: 'Order name' },
    { key: 'tasks',      label: 'Tasks status' },
    { key: 'status',     label: 'Order status' },
    { key: 'deadline',   label: 'Deadline' },
    { key: 'unit',       label: 'Executing unit' },
    { key: 'assignedTo', label: 'Assigned to' },
    { key: 'createdBy',  label: 'Created by' },
  ];

  visibleColumns: Record<string, boolean> = {
    created:    true,
    patient:    true,
    orderType:  true,
    orderName:  true,
    tasks:      true,
    status:     true,
    deadline:   true,
    unit:       true,
    assignedTo: true,
    createdBy:  true,
  };

  toggleColumn(key: string) {
    this.visibleColumns[key] = !this.visibleColumns[key];
  }

  orders: OrderRow[] = [
    { created: '20.2.2024 11:35', patient: 'Anna Müller',    pid: '123455-9001', severity: 'critical', orderType: 'Ward order',     orderName: 'Post-op monitoring',        status: 'new',         tasks: '0/2',  deadline: '28.2.2024', unit: '2102Y', assignedTo: 'Dr. Sonja Weber',           createdBy: 'Dr. Erik Lund'        },
    { created: '20.2.2024 11:35', patient: 'Lars Hansen',    pid: '123455-9001', severity: 'critical', orderType: 'Referral order', orderName: 'Cardiology referral',       status: 'in-progress', tasks: '2/4',  deadline: '01.3.2024', unit: '2102Y', assignedTo: 'Jonas Berg',                createdBy: 'Nurse Maria Nilsson'  },
    { created: '20.2.2024 11:35', patient: 'Emilia Rossi',   pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Blood work',                status: 'new',         tasks: '0/1',  deadline: '02.3.2024', unit: '3101Y', assignedTo: 'Karin Virtanen',            createdBy: 'Dr. Lukas Schneider'  },
    { created: '20.2.2024 11:35', patient: 'Annika Müller',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Rehabilitation plan',       status: 'in-progress', tasks: '2/5',  deadline: '05.3.2024', unit: '2102Y', assignedTo: 'Kingston-Kupiainen Maria', createdBy: 'Dr. Petra Novak'      },
    { created: '20.2.2024 11:35', patient: 'Lea Fischer',    pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Orthopedic follow-up',      status: 'in-progress', tasks: '1/2',  deadline: '03.3.2024', unit: '4203B', assignedTo: 'Dr. Markus Keller',         createdBy: 'Nurse Hanna Koskinen' },
    { created: '20.2.2024 11:35', patient: 'Mikkel Jensen',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Wound care protocol',       status: 'in-progress', tasks: '2/5',  deadline: '04.3.2024', unit: '3101Y', assignedTo: 'Daniel Sørensen',           createdBy: 'Dr. Elena Petrova'    },
    { created: '20.2.2024 11:35', patient: 'Sonja Lindberg', pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Medication review',         status: 'new',         tasks: '0/3',  deadline: '06.3.2024', unit: '1104A', assignedTo: 'Dr. Anne Weber',             createdBy: 'Dr. Thomas Bauer'     },
    { created: '20.2.2024 11:35', patient: 'Matteo Bianchi', pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Neurology referral',        status: 'in-progress', tasks: '4/6',  deadline: '07.3.2024', unit: '2102Y', assignedTo: 'Mika Laine',                createdBy: 'Nurse Ingrid Dahl'    },
    { created: '20.2.2024 11:35', patient: 'Nora Johansson', pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Discharge planning',        status: 'new',         tasks: '0/2',  deadline: '08.3.2024', unit: '4203B', assignedTo: 'Laura Nieminen',            createdBy: 'Dr. Karl Hoffmann'    },
    { created: '20.2.2024 11:35', patient: 'Daniel Schmidt', pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Pain management plan',      status: 'in-progress', tasks: '1/4',  deadline: '09.3.2024', unit: '3101Y', assignedTo: 'Sanne Lindholm',            createdBy: 'Dr. Eva Lundqvist'    },
    { created: '20.2.2024 11:35', patient: 'Klara Svensson', pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Post-discharge check',      status: 'completed',   tasks: '2/2',  deadline: '10.3.2024', unit: '2102Y', assignedTo: 'Jonas Aaltonen',            createdBy: 'Nurse Lena Weber'     },
    { created: '20.2.2024 11:35', patient: 'Oliver Wagner',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Fluid balance monitoring',  status: 'in-progress', tasks: '2/3',  deadline: '11.3.2024', unit: '1104A', assignedTo: 'Dr. Daniel Novak',          createdBy: 'Dr. Antti Korhonen'   },
    { created: '20.2.2024 11:35', patient: 'Elisa Conti',    pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Physiotherapy referral',    status: 'in-progress', tasks: '1/2',  deadline: '12.3.2024', unit: '4203B', assignedTo: 'Anna Bergström',            createdBy: 'Dr. Martin Keller'    },
    { created: '20.2.2024 11:35', patient: 'Hendrik Olsen',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Vital signs protocol',      status: 'pending',     tasks: '1/5',  deadline: '13.3.2024', unit: '2102Y', assignedTo: 'Erik Schneider',            createdBy: 'Nurse Sara Niemi'     },
    { created: '20.2.2024 11:35', patient: 'Mia Becker',     pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Lab results follow-up',     status: 'cancelled',   tasks: '2/5',  deadline: '14.3.2024', unit: '3101Y', assignedTo: 'Stefan Meier',              createdBy: 'Dr. Lukas Bergmann'   },
    { created: '20.2.2024 11:35', patient: 'Tobias Eriksen', pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Endocrinology referral',    status: 'completed',   tasks: '2/2',  deadline: '15.3.2024', unit: '1104A', assignedTo: 'Petra Lind',                createdBy: 'Dr. Hanna Weber'      },
    { created: '20.2.2024 11:35', patient: 'Clara Hoffmann', pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Nutrition assessment',      status: 'completed',   tasks: '3/3',  deadline: '16.3.2024', unit: '2102Y', assignedTo: 'Elena Virtanen',            createdBy: 'Nurse Elin Saarinen'  },
    { created: '20.2.2024 11:35', patient: 'Laura Petersen', pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'GP handover summary',       status: 'completed',   tasks: '1/1',  deadline: '17.3.2024', unit: '3101Y', assignedTo: 'Anna Novak',                createdBy: 'Dr. Matteo Ricci'     },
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
