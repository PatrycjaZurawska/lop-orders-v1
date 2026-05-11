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
import { Component, Input, OnChanges, inject } from '@angular/core';
import { NgFor, NgIf, NgTemplateOutlet, LowerCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OrdersService } from '../orders.service';
import type { ScheduleTask, SchedulePatient, TaskRow, OrderRow, OrderDetail } from '../orders.service';
import { CreateOrderModal } from '../create-order-modal/create-order-modal';
import type { CreatedOrder } from '../create-order-modal/create-order-modal';

@Component({
  selector: 'app-care-actions',
  standalone: true,
  imports: [NgFor, NgIf, NgTemplateOutlet, LowerCasePipe, FormsModule],
  template: `
    <div class="ca-outer" *ngIf="!embedded">
      <div class="card ca-card">
        <div class="card-body p-0 d-flex flex-column h-100">

          <!-- Title row + settings icon (Spine btn-icon) -->
          <div class="d-flex align-items-center justify-content-between px-3 pt-3 pb-2 flex-shrink-0">
            <h2 class="ca-title mb-0">Care Actions</h2>
            <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Module settings">
              <span class="icon icon-settings icon-size-3"></span>
            </button>
          </div>

          <ng-container *ngTemplateOutlet="caContent"></ng-container>
        </div>
      </div>
    </div>

    <!-- Embedded mode: same title + settings row as standalone, no outer card -->
    <div class="ca-embedded" *ngIf="embedded">
      <div class="d-flex align-items-center justify-content-between px-3 pt-3 pb-2 flex-shrink-0">
        <h2 class="ca-title mb-0">Care Actions</h2>
        <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Module settings">
          <span class="icon icon-settings icon-size-3"></span>
        </button>
      </div>
      <ng-container *ngTemplateOutlet="caContent"></ng-container>
    </div>

    <ng-template #caContent>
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
              <span class="ca-order-count">{{ activeTab === 'tasks' ? displayTaskRows.length + ' rivä' : displayOrders.length + ' orders' }}</span>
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
          <div class="ca-orders-area" *ngIf="activeTab === 'orders'">
            <div class="ca-table-scroll">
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
                <tr *ngFor="let order of displayOrders; let i = index"
                    [class.ca-row-critical]="order.severity === 'critical'"
                    [class.ca-row-critical-last]="order.severity === 'critical' && !displayOrders[i+1]?.severity"
                    [class.ca-row-selected]="selectedOrder?.id === order.id"
                    style="cursor:pointer"
                    (click)="openOrderDetail(order)">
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
            </div><!-- /.ca-table-scroll -->

            <!-- ===== ORDER DETAIL PANEL ===== -->
            <div class="ca-detail-panel" *ngIf="selectedOrder && selectedOrderDetail">
              <!-- Header -->
              <div class="ca-dp-header">
                <span class="ca-dp-title">{{ selectedOrder.orderName }}</span>
                <button type="button" class="ca-dp-close" aria-label="Close" (click)="closeOrderDetail()">&#x2715;</button>
              </div>
              <div class="ca-dp-meta">
                <span class="ca-dp-meta-date">{{ selectedOrderDetail.createdAt }}</span>
                <span class="ca-dp-meta-sep">·</span>
                <span class="ca-dp-meta-user">{{ selectedOrderDetail.createdBy }}</span>
                <!-- Actions dropdown -->
                <div class="ca-dp-actions-wrap ms-auto">
                  <button type="button" class="btn btn-secondary btn-sm ca-dp-actions-btn"
                          (click)="actionsMenuOpen = !actionsMenuOpen">
                    Actions <span class="icon icon-expand-tiny icon-size-2 ms-1"></span>
                  </button>
                  <div class="ca-dp-actions-menu" *ngIf="actionsMenuOpen">
                    <button type="button" class="ca-dp-actions-item"
                            (click)="openEditOrder(); actionsMenuOpen = false">Edit order</button>
                    <div class="ca-dp-actions-divider"></div>
                    <button type="button" class="ca-dp-actions-item ca-dp-actions-item--danger"
                            (click)="openCancelConfirm(); actionsMenuOpen = false">Cancel order</button>
                  </div>
                </div>
              </div>

              <!-- Cancel confirmation modal overlay (Figma DS_Dialog pattern) -->
              <div class="ca-cancel-backdrop" *ngIf="cancelConfirmOpen" (click)="cancelConfirmOpen = false">
                <div class="ca-cancel-dialog" (click)="$event.stopPropagation()">
                  <!-- Header -->
                  <div class="ca-cancel-header">
                    <span class="ca-cancel-header-icon">
                      <span class="icon icon-status-warning icon-size-3"></span>
                    </span>
                    <div class="ca-cancel-header-text">
                      <p class="ca-cancel-title">Cancel order?</p>
                      <p class="ca-cancel-body">Tasks that have not yet been performed will be marked as cancelled. This action cannot be undone.</p>
                    </div>
                    <button type="button" class="ca-cancel-close" aria-label="Close"
                            (click)="cancelConfirmOpen = false">
                      <span class="icon icon-cancel-small icon-size-3"></span>
                    </button>
                  </div>
                  <!-- Button bar -->
                  <div class="ca-cancel-footer">
                    <button type="button" class="ca-cancel-btn ca-cancel-btn--primary"
                            (click)="confirmCancelOrder()">Yes, cancel order</button>
                    <button type="button" class="ca-cancel-btn ca-cancel-btn--secondary"
                            (click)="cancelConfirmOpen = false">Keep order</button>
                  </div>
                </div>
              </div>

              <div class="ca-dp-body">
                <!-- Order details section — mirrors create-order-modal fields -->
                <div class="ca-dp-section">
                  <div class="ca-dp-section-title">Order details</div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Order type:</span>
                    <span class="ca-dp-value">{{ selectedOrder.orderType }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Urgency:</span>
                    <span class="ca-dp-value">
                      <span class="ca-dp-urgency-badge ca-dp-urgency-{{selectedOrderDetail.urgency | lowercase}}">
                        {{ selectedOrderDetail.urgency }}
                      </span>
                    </span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Responsible:</span>
                    <span class="ca-dp-value">
                      {{ selectedOrderDetail.responsibleValue }}
                      <span class="ca-dp-responsible-kind">({{ selectedOrderDetail.responsibleKind }})</span>
                    </span>
                  </div>
                  <div class="ca-dp-field-row" *ngIf="selectedOrderDetail.onBehalfOf">
                    <span class="ca-dp-label">On behalf of:</span>
                    <span class="ca-dp-value">{{ selectedOrderDetail.onBehalfOf }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Executing unit:</span>
                    <span class="ca-dp-value">{{ selectedOrder.unit }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Deadline:</span>
                    <span class="ca-dp-value">{{ selectedOrder.deadline }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Created by:</span>
                    <span class="ca-dp-value">{{ selectedOrderDetail.createdBy }}</span>
                  </div>
                  <div class="ca-dp-field-row ca-dp-field-row--multiline" *ngIf="selectedOrderDetail.clinicalIntent">
                    <span class="ca-dp-label">Clinical notes:</span>
                    <span class="ca-dp-value">{{ selectedOrderDetail.clinicalIntent }}</span>
                  </div>
                </div>

                <!-- Tasks section -->
                <div class="ca-dp-section">
                  <div class="ca-dp-section-title">
                    Tasks
                    <button type="button" class="btn btn-sm ca-dp-add-task-btn ms-auto" aria-label="Add task">
                      <span class="icon icon-add icon-size-3"></span>
                    </button>
                  </div>
                  <div class="ca-dp-tasks-hint" *ngIf="selectedOrderDetail.tasks.length === 0">
                    No tasks assigned yet.
                  </div>
                  <div class="ca-dp-task-item"
                       *ngFor="let t of selectedOrderDetail.tasks; let ti = index">
                    <!-- Summary row (always visible) -->
                    <div class="ca-dp-task-summary"
                         (click)="toggleTaskExpand(ti)"
                         [class.ca-dp-task-summary--expanded]="expandedTaskIdx === ti">
                      <!-- Status icon (also acts as status indicator) -->
                      <span class="ca-dp-task-status-icon"
                            [title]="t.status">
                        <span class="icon icon-size-2"
                              [class.icon-status-ongoing]="t.status === 'planned'"
                              [class.icon-status-success]="t.status === 'completed'"
                              [class.icon-status-fail]="t.status === 'overdue' || t.status === 'not-performed'"
                              [class.icon-status-warning]="t.status === 'deferred'"
                              [class.icon-status-pending]="false"></span>
                      </span>
                      <span class="ca-dp-task-name">{{ t.name }}</span>
                      <span class="ca-dp-task-freq">{{ t.freq }}</span>
                      <!-- Assignee mini-chip -->
                      <span class="ca-dp-task-assignee-icon" *ngIf="t.assignee" [title]="t.assignee">
                        <span class="icon icon-user icon-size-2"></span>
                      </span>
                      <!-- Schedule time chip — first time bubble -->
                      <span class="ca-dp-task-time-chip" *ngIf="t.schedTimes && t.schedTimes.length > 0">
                        <span class="icon icon-time icon-size-2"></span>
                        {{ t.schedTimes[0] }}<span *ngIf="t.schedTimes.length > 1"> +{{ t.schedTimes.length - 1 }}</span>
                      </span>
                      <span class="ca-dp-task-expand-icon">
                        <span class="icon icon-size-2"
                              [class.icon-expand-tiny]="expandedTaskIdx !== ti"
                              [class.icon-collapse-tiny]="expandedTaskIdx === ti"></span>
                      </span>
                    </div>
                    <!-- Expanded detail -->
                    <div class="ca-dp-task-detail" *ngIf="expandedTaskIdx === ti">
                      <!-- Schedule row -->
                      <div class="ca-dp-task-detail-row">
                        <span class="ca-dp-detail-label">Schedule</span>
                        <span class="ca-dp-detail-value">
                          <ng-container *ngIf="t.schedTimes && t.schedTimes.length > 0">
                            <span class="ca-dp-time-bubble"
                                  *ngFor="let st of t.schedTimes">{{ st }}</span>
                          </ng-container>
                          <span *ngIf="!t.schedTimes || t.schedTimes.length === 0"
                                class="ca-dp-detail-muted">{{ t.freq }}</span>
                        </span>
                      </div>
                      <!-- Assignee row -->
                      <div class="ca-dp-task-detail-row">
                        <span class="ca-dp-detail-label">Assignee</span>
                        <span class="ca-dp-detail-value">{{ t.assignee || '—' }}</span>
                      </div>
                      <!-- Status change row -->
                      <div class="ca-dp-task-detail-row ca-dp-task-status-row">
                        <span class="ca-dp-detail-label">Status</span>
                        <div class="ca-dp-status-btns">
                          <button type="button"
                                  class="ca-dp-status-btn"
                                  [class.ca-dp-status-btn--active]="t.status === 'planned'"
                                  title="Planned"
                                  (click)="setDetailTaskStatus(t, 'planned'); $event.stopPropagation()">
                            <span class="icon icon-status-ongoing icon-size-3"></span>
                            <span class="ca-dp-status-btn-label">Planned</span>
                          </button>
                          <button type="button"
                                  class="ca-dp-status-btn"
                                  [class.ca-dp-status-btn--active]="t.status === 'completed'"
                                  title="Completed"
                                  (click)="setDetailTaskStatus(t, 'completed'); $event.stopPropagation()">
                            <span class="icon icon-status-success icon-size-3"></span>
                            <span class="ca-dp-status-btn-label">Completed</span>
                          </button>
                          <button type="button"
                                  class="ca-dp-status-btn"
                                  [class.ca-dp-status-btn--active]="t.status === 'not-performed'"
                                  title="Not performed"
                                  (click)="setDetailTaskStatus(t, 'not-performed'); $event.stopPropagation()">
                            <span class="icon icon-status-fail icon-size-3"></span>
                            <span class="ca-dp-status-btn-label">Not performed</span>
                          </button>
                          <button type="button"
                                  class="ca-dp-status-btn"
                                  [class.ca-dp-status-btn--active]="t.status === 'deferred'"
                                  title="Deferred"
                                  (click)="setDetailTaskStatus(t, 'deferred'); $event.stopPropagation()">
                            <span class="icon icon-status-warning icon-size-3"></span>
                            <span class="ca-dp-status-btn-label">Deferred</span>
                          </button>
                        </div>
                      </div>
                      <!-- Comment row — shown only for not-performed / deferred -->
                      <div class="ca-dp-task-detail-row ca-dp-task-comment-row"
                           *ngIf="t.status === 'not-performed' || t.status === 'deferred'">
                        <div class="ca-dp-comment-field">
                          <label class="ca-dp-comment-label">
                            {{ t.status === 'not-performed' ? 'Reason not performed' : 'Reason for deferral' }}
                          </label>
                          <textarea class="ca-dp-comment-textarea"
                                    rows="2"
                                    [placeholder]="t.status === 'not-performed' ? 'Why was this task not performed?' : 'Why was this task deferred?'"
                                    [(ngModel)]="t.comment"
                                    (ngModelChange)="savedCommentTaskIdx = null"
                                    (click)="$event.stopPropagation()"></textarea>
                          <div class="ca-dp-comment-actions">
                            <button type="button"
                                    class="btn btn-sm"
                                    [class.btn-primary]="savedCommentTaskIdx !== ti"
                                    [class.btn-outline-success]="savedCommentTaskIdx === ti"
                                    [disabled]="!t.comment || t.comment.trim() === ''"
                                    (click)="saveTaskComment(ti); $event.stopPropagation()">
                              {{ savedCommentTaskIdx === ti ? 'Saved' : 'Save comment' }}
                            </button>
                          </div>
                        </div>
                      </div>
                      <!-- Billing code row -->
                      <div class="ca-dp-task-detail-row">
                        <span class="ca-dp-detail-label">Billing</span>
                        <span class="ca-dp-detail-value">
                          <span *ngIf="t.billingCode" class="ca-dp-billing-chip">{{ t.billingCode }}
                            <span *ngIf="t.billingDuration" class="ca-dp-billing-duration">&nbsp;·&nbsp;{{ t.billingDuration }} min</span>
                          </span>
                          <span *ngIf="!t.billingCode" class="ca-dp-detail-muted">Not coded</span>
                        </span>
                      </div>
                      <!-- Time spent row (always visible for execution tracking) -->
                      <div class="ca-dp-task-detail-row ca-dp-task-time-row">
                        <span class="ca-dp-detail-label">Time spent</span>
                        <div class="ca-dp-time-spent-field" (click)="$event.stopPropagation()">
                          <input type="number" min="0" max="999"
                                 class="ca-dp-time-input"
                                 placeholder="—"
                                 [(ngModel)]="t.timeSpent" />
                          <span class="ca-dp-time-unit">min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div><!-- /.ca-dp-body -->
            </div><!-- /.ca-detail-panel -->
          </div><!-- /.ca-orders-area -->

          <!-- Tasks table -->
          <!-- ===== TASKS VIEW ===== -->
          <div class="ca-orders-area" *ngIf="activeTab === 'tasks'">
            <div class="ca-table-scroll">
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
                <tr *ngFor="let t of displayTaskRows; let i = index"
                    [class.ca-row-critical]="t.severity === 'critical'"
                    [class.ca-row-critical-last]="t.severity === 'critical' && !displayTaskRows[i+1]?.severity"
                    [class.ca-row-selected]="selectedTaskRow === t"
                    style="cursor:pointer"
                    (click)="openTaskDetail(t)">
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
            </div><!-- /.ca-table-scroll -->

            <!-- ===== TASK DETAIL PANEL ===== -->
            <div class="ca-detail-panel" *ngIf="selectedTaskRow">
              <!-- Header -->
              <div class="ca-dp-header">
                <span class="ca-dp-title">{{ selectedTaskRow.task }}</span>
                <button type="button" class="ca-dp-close" aria-label="Close" (click)="closeTaskDetail()">&#x2715;</button>
              </div>
              <div class="ca-dp-meta">
                <span class="ca-dp-meta-date">{{ selectedTaskRow.assigned }}</span>
                <span class="ca-dp-meta-sep">·</span>
                <span class="ca-dp-meta-user">{{ selectedTaskRow.assignedBy }}</span>
              </div>

              <div class="ca-dp-body">
                <!-- Task details section -->
                <div class="ca-dp-section">
                  <div class="ca-dp-section-title">Task details</div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Patient:</span>
                    <span class="ca-dp-value">
                      {{ selectedTaskRow.patient }}
                      <span class="ca-dp-responsible-kind">{{ selectedTaskRow.pid }}</span>
                    </span>
                  </div>
                  <div class="ca-dp-field-row" *ngIf="selectedTaskRow.severity === 'critical'">
                    <span class="ca-dp-label">Priority:</span>
                    <span class="ca-dp-value">
                      <span class="badge ca-badge-critical">Critical</span>
                    </span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Source:</span>
                    <span class="ca-dp-value">
                      <a href="#" class="ca-source-link" (click)="$event.preventDefault()">{{ selectedTaskRow.sourceLabel }}</a>
                    </span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Execution:</span>
                    <span class="ca-dp-value">{{ selectedTaskRow.execution }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Responsible nurse:</span>
                    <span class="ca-dp-value">{{ selectedTaskRow.nurse }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Executing unit:</span>
                    <span class="ca-dp-value">{{ selectedTaskRow.unit }}</span>
                  </div>
                  <div class="ca-dp-field-row">
                    <span class="ca-dp-label">Assigned by:</span>
                    <span class="ca-dp-value">{{ selectedTaskRow.assignedBy }}</span>
                  </div>
                  <div class="ca-dp-field-row" *ngIf="selectedTaskRow.billingCode">
                    <span class="ca-dp-label">Billing code:</span>
                    <span class="ca-dp-value">
                      <span class="ca-dp-billing-chip">{{ selectedTaskRow.billingCode }}
                        <span *ngIf="selectedTaskRow.billingDuration" class="ca-dp-billing-duration">&nbsp;·&nbsp;{{ selectedTaskRow.billingDuration }} min</span>
                      </span>
                    </span>
                  </div>
                </div>

                <!-- Occurrences section -->
                <div class="ca-dp-section">
                  <div class="ca-dp-section-title">
                    Occurrences
                    <span class="ca-dp-occ-count">{{ occurrenceRecordedCount(selectedTaskRow) }} of {{ selectedTaskRow.occurrences?.length || 0 }} recorded</span>
                  </div>

                  <div class="ca-dp-occurrence-list" *ngIf="selectedTaskRow.occurrences && selectedTaskRow.occurrences.length > 0">
                    <div *ngFor="let occ of selectedTaskRow.occurrences; let oi = index"
                         class="ca-dp-occurrence-item">
                      <!-- Summary row -->
                      <div class="ca-dp-task-summary"
                           (click)="expandedOccurrenceIdx = expandedOccurrenceIdx === oi ? null : oi; savedOccurrenceCommentIdx = null"
                           [class.ca-dp-task-summary--expanded]="expandedOccurrenceIdx === oi">
                        <span class="ca-dp-task-status-icon">
                          <span class="icon icon-size-2"
                                [class.icon-status-ongoing]="occ.status === 'planned'"
                                [class.icon-status-success]="occ.status === 'completed'"
                                [class.icon-status-fail]="occ.status === 'not-performed'"
                                [class.icon-status-warning]="occ.status === 'deferred'"></span>
                        </span>
                        <span class="ca-dp-occ-datetime">{{ occ.scheduledAt }}</span>
                        <span class="ca-dp-occ-executor" *ngIf="occ.executor">{{ occ.executor }}</span>
                        <span class="ca-dp-task-time-chip" *ngIf="occ.timeSpent">{{ occ.timeSpent }} min</span>
                        <span class="ca-dp-task-expand-icon">
                          <span class="icon icon-size-2"
                                [class.icon-expand-tiny]="expandedOccurrenceIdx !== oi"
                                [class.icon-collapse-tiny]="expandedOccurrenceIdx === oi"></span>
                        </span>
                      </div>
                      <!-- Expanded detail -->
                      <div class="ca-dp-task-detail" *ngIf="expandedOccurrenceIdx === oi">
                        <!-- Performed by row -->
                        <div class="ca-dp-task-detail-row">
                          <span class="ca-dp-detail-label">Performed by</span>
                          <span class="ca-dp-detail-value">{{ occ.executor || '—' }}</span>
                        </div>
                        <!-- Status change row -->
                        <div class="ca-dp-task-detail-row ca-dp-task-status-row">
                          <span class="ca-dp-detail-label">Status</span>
                          <div class="ca-dp-status-btns">
                            <button type="button" class="ca-dp-status-btn"
                                    [class.ca-dp-status-btn--active]="occ.status === 'planned'"
                                    title="Planned"
                                    (click)="occ.status = 'planned'; savedOccurrenceCommentIdx = null; $event.stopPropagation()">
                              <span class="icon icon-status-ongoing icon-size-3"></span>
                              <span class="ca-dp-status-btn-label">Planned</span>
                            </button>
                            <button type="button" class="ca-dp-status-btn"
                                    [class.ca-dp-status-btn--active]="occ.status === 'completed'"
                                    title="Completed"
                                    (click)="occ.status = 'completed'; savedOccurrenceCommentIdx = null; $event.stopPropagation()">
                              <span class="icon icon-status-success icon-size-3"></span>
                              <span class="ca-dp-status-btn-label">Completed</span>
                            </button>
                            <button type="button" class="ca-dp-status-btn"
                                    [class.ca-dp-status-btn--active]="occ.status === 'not-performed'"
                                    title="Not performed"
                                    (click)="occ.status = 'not-performed'; savedOccurrenceCommentIdx = null; $event.stopPropagation()">
                              <span class="icon icon-status-fail icon-size-3"></span>
                              <span class="ca-dp-status-btn-label">Not performed</span>
                            </button>
                            <button type="button" class="ca-dp-status-btn"
                                    [class.ca-dp-status-btn--active]="occ.status === 'deferred'"
                                    title="Deferred"
                                    (click)="occ.status = 'deferred'; savedOccurrenceCommentIdx = null; $event.stopPropagation()">
                              <span class="icon icon-status-warning icon-size-3"></span>
                              <span class="ca-dp-status-btn-label">Deferred</span>
                            </button>
                          </div>
                        </div>
                        <!-- Comment row — not-performed / deferred -->
                        <div class="ca-dp-task-detail-row ca-dp-task-comment-row"
                             *ngIf="occ.status === 'not-performed' || occ.status === 'deferred'">
                          <div class="ca-dp-comment-field">
                            <label class="ca-dp-comment-label">
                              {{ occ.status === 'not-performed' ? 'Reason not performed' : 'Reason for deferral' }}
                            </label>
                            <textarea class="ca-dp-comment-textarea" rows="2"
                                      [placeholder]="occ.status === 'not-performed' ? 'Why was this task not performed?' : 'Why was this task deferred?'"
                                      [(ngModel)]="occ.comment"
                                      (ngModelChange)="savedOccurrenceCommentIdx = null"
                                      (click)="$event.stopPropagation()"></textarea>
                            <div class="ca-dp-comment-actions">
                              <button type="button" class="btn btn-sm"
                                      [class.btn-primary]="savedOccurrenceCommentIdx !== oi"
                                      [class.btn-outline-success]="savedOccurrenceCommentIdx === oi"
                                      [disabled]="!occ.comment || occ.comment.trim() === ''"
                                      (click)="savedOccurrenceCommentIdx = oi; $event.stopPropagation()">
                                {{ savedOccurrenceCommentIdx === oi ? 'Saved' : 'Save comment' }}
                              </button>
                            </div>
                          </div>
                        </div>
                        <!-- Time spent row -->
                        <div class="ca-dp-task-detail-row ca-dp-task-time-row">
                          <span class="ca-dp-detail-label">Time spent</span>
                          <div class="ca-dp-time-spent-field" (click)="$event.stopPropagation()">
                            <input type="number" min="0" max="999" class="ca-dp-time-input"
                                   placeholder="—" [(ngModel)]="occ.timeSpent" />
                            <span class="ca-dp-time-unit">min</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="ca-dp-tasks-hint"
                       *ngIf="!selectedTaskRow.occurrences || selectedTaskRow.occurrences.length === 0">
                    No occurrences scheduled.
                  </div>
                </div>
              </div><!-- /.ca-dp-body -->
            </div><!-- /.ca-detail-panel -->
          </div><!-- /.ca-orders-area (tasks) -->

          <!-- ===== SCHEDULE VIEW ===== -->
          <div class="ca-schedule" *ngIf="activeTab === 'schedule'">

            <!-- Toolbar: view toggle + day nav + legend -->
            <div class="ca-sched-toolbar">
              <!-- Spine-style segmented control: hidden in single-patient mode -->
              <div class="ca-sched-toggle" role="group" aria-label="View mode" *ngIf="!patientFilter">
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

            <!-- Patient selector (patient view): hidden in single-patient mode since there is only one patient -->
            <div class="ca-sched-patient-header" *ngIf="schedView==='patient' && !patientFilter">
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
                <ng-container *ngFor="let patient of displayVisibleSchedPatients">

                  <!-- Patient group header row -->
                  <div class="ca-sched-patient-group-row"
                       (click)="togglePatientGroup(patient.pid)">
                    <div class="ca-sched-group-label"
                         [class.ca-sched-critical-accent]="patient.severity === 'critical'">
                      <span class="ca-sched-chevron">{{ (expandedPatients[patient.pid] !== false) ? '&#9660;' : '&#9658;' }}</span>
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
                  <ng-container *ngIf="expandedPatients[patient.pid] !== false">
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

    </ng-template>
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; overflow: hidden; }

    .ca-outer { display: flex; flex-direction: column; flex: 1; padding: 8px; overflow: hidden; }

    /* Embedded mode: fills parent module-card content area directly, no padding */
    .ca-embedded { display: flex; flex-direction: column; flex: 1; overflow: hidden; }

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
       ORDERS AREA (table + detail panel)
       ====================================================== */
    .ca-orders-area {
      flex: 1; display: flex; flex-direction: row; position: relative;
      overflow: hidden;
    }
    .ca-orders-area .ca-table-scroll {
      flex: 1; overflow-y: auto; overflow-x: auto; border-top: 1px solid #cbcccd;
      min-width: 0;
    }

    /* Selected order row highlight */
    .ca-row-selected td { background: #eef3fe !important; }

    /* ---- Detail panel ---- */
    .ca-detail-panel {
      width: 520px; flex-shrink: 0;
      display: flex; flex-direction: column;
      background: #fff;
      border-left: 1px solid #cbcccd;
      border-top: 1px solid #cbcccd;
      overflow: hidden;
      box-shadow: -4px 0 16px rgba(0,0,0,0.08);
    }

    /* Header */
    .ca-dp-header {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 16px 0;
      flex-shrink: 0;
    }
    .ca-dp-title {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600;
      color: #282c2f; flex: 1; min-width: 0;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .ca-dp-close {
      background: none; border: none; cursor: pointer;
      padding: 0 6px; line-height: 1; font-size: 18px;
      color: #64676a; border-radius: 4px; flex-shrink: 0;
    }
    .ca-dp-close:hover { background: #f0f0f0; color: #282c2f; }

    /* Meta row: date · user · Actions */
    .ca-dp-meta {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      padding: 6px 16px 10px;
      border-bottom: 1px solid #edeeee;
      flex-shrink: 0;
    }
    .ca-dp-meta-date, .ca-dp-meta-user {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
    }
    .ca-dp-meta-sep { color: #cbcccd; }
    .ca-dp-actions-btn { font-size: 13px; flex-shrink: 0; }

    /* Scrollable body */
    .ca-dp-body { flex: 1; overflow-y: auto; padding: 0 0 8px; }

    /* Section block */
    .ca-dp-section {
      padding: 12px 16px 4px;
      border-bottom: 1px solid #edeeee;
    }
    .ca-dp-section:last-child { border-bottom: none; }

    /* Section title */
    .ca-dp-section-title {
      display: flex; align-items: center; gap: 6px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600;
      color: #282c2f; margin-bottom: 10px;
    }

    /* Field rows (label + value) */
    .ca-dp-field-row {
      display: grid; grid-template-columns: 150px 1fr; gap: 4px 12px;
      margin-bottom: 8px; align-items: baseline;
    }
    .ca-dp-field-row--multiline { align-items: start; }
    .ca-dp-label {
      font-family: 'Inter', sans-serif; font-size: 13px;
      color: #64676a; white-space: nowrap;
    }
    .ca-dp-value {
      font-family: 'Inter', sans-serif; font-size: 14px;
      color: #282c2f; word-break: break-word;
    }
    .ca-dp-responsible-kind {
      font-size: 12px; color: #64676a; margin-left: 4px;
    }

    /* Urgency badge */
    .ca-dp-urgency-badge {
      display: inline-block; font-family: 'Inter', sans-serif;
      font-size: 12px; font-weight: 600; border-radius: 10px;
      padding: 1px 10px; text-transform: capitalize;
    }
    .ca-dp-urgency-normal    { background: #edeeee; color: #282c2f; }
    .ca-dp-urgency-high      { background: #ffd8ae; color: #282c2f; }
    .ca-dp-urgency-critical  { background: #ffc2c2; color: #bc2426; }
    .ca-dp-urgency-immediate { background: #bc2426; color: #fff; }

    /* Task list — expandable items */
    .ca-dp-add-task-btn {
      width: 28px; height: 28px; padding: 0; display: flex; align-items: center;
      justify-content: center; border: 1px solid #cbcccd; border-radius: 6px; color: #1861f2;
    }
    .ca-dp-tasks-hint {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
      margin-bottom: 8px; font-style: italic;
    }

    /* Each task item wrapper */
    .ca-dp-task-item {
      border: 1px solid #edeeee; border-radius: 8px;
      margin-bottom: 6px; overflow: hidden;
    }
    .ca-dp-task-item:last-child { margin-bottom: 2px; }

    /* Summary row (clickable header) */
    .ca-dp-task-summary {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 10px; cursor: pointer;
      background: #fafafa;
      transition: background 0.1s;
      user-select: none;
    }
    .ca-dp-task-summary:hover { background: #f0f4ff; }
    .ca-dp-task-summary--expanded { background: #eef3fe; }

    /* Status icon column */
    .ca-dp-task-status-icon { flex-shrink: 0; display: flex; align-items: center; }
    .ca-dp-task-status-icon .icon-status-ongoing    { color: #1861f2; }
    .ca-dp-task-status-icon .icon-status-success    { color: #1a7f3c; }
    .ca-dp-task-status-icon .icon-status-fail       { color: #bc2426; }
    .ca-dp-task-status-icon .icon-status-warning    { color: #b45309; }
    .ca-dp-task-status-icon .icon-status-pending    { color: #64676a; }

    .ca-dp-task-name {
      flex: 1; font-family: 'Inter', sans-serif; font-size: 13px;
      color: #282c2f; min-width: 0;
    }
    .ca-dp-task-freq {
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 500;
      color: #64676a; background: #edeeee; border-radius: 10px;
      padding: 1px 8px; white-space: nowrap; flex-shrink: 0;
    }
    .ca-dp-task-assignee-icon { flex-shrink: 0; color: #64676a; display: flex; align-items: center; }
    .ca-dp-task-time-chip {
      display: inline-flex; align-items: center; gap: 3px;
      font-family: 'Inter', sans-serif; font-size: 11px; color: #64676a;
      background: #f0f4ff; border-radius: 8px; padding: 1px 7px;
      white-space: nowrap; flex-shrink: 0;
    }
    .ca-dp-task-time-chip .icon { color: #1861f2; }
    .ca-dp-task-expand-icon { flex-shrink: 0; color: #64676a; display: flex; align-items: center; }

    /* Expanded detail section */
    .ca-dp-task-detail {
      background: #fff;
      border-top: 1px solid #edeeee;
      padding: 8px 12px 10px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .ca-dp-task-detail-row {
      display: flex; align-items: flex-start; gap: 8px;
    }
    .ca-dp-detail-label {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
      color: #64676a; white-space: nowrap; width: 68px; flex-shrink: 0; margin-top: 2px;
    }
    .ca-dp-detail-value {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      flex: 1; display: flex; flex-wrap: wrap; gap: 4px; align-items: center;
    }
    .ca-dp-detail-muted { color: #64676a; font-style: italic; }

    /* Time bubbles in expanded schedule row */
    .ca-dp-time-bubble {
      display: inline-block; font-family: 'Inter', sans-serif;
      font-size: 12px; font-weight: 500; color: #1861f2;
      background: #eef3fe; border: 1px solid #bcd0fc;
      border-radius: 6px; padding: 1px 8px; white-space: nowrap;
    }

    /* Status change buttons */
    .ca-dp-task-status-row { align-items: center; }
    .ca-dp-status-btns {
      display: flex; gap: 6px; flex-wrap: wrap; flex: 1;
    }
    .ca-dp-status-btn {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 3px 10px 3px 6px;
      background: #fff; border: 1px solid #cbcccd; border-radius: 20px;
      cursor: pointer; font-family: 'Inter', sans-serif; font-size: 12px;
      color: #64676a; white-space: nowrap;
      transition: border-color 0.12s, background 0.12s, color 0.12s;
    }
    .ca-dp-status-btn:hover { border-color: #1861f2; color: #1861f2; background: #f0f4ff; }
    .ca-dp-status-btn--active { background: #1861f2; border-color: #1861f2; color: #fff; }
    .ca-dp-status-btn--active .icon { color: #fff !important; }
    .ca-dp-status-btn .icon-status-ongoing { color: #1861f2; }
    .ca-dp-status-btn .icon-status-success { color: #1a7f3c; }
    .ca-dp-status-btn .icon-status-pending { color: #64676a; }
    .ca-dp-status-btn .icon-status-fail    { color: #bc2426; }
    .ca-dp-status-btn .icon-status-warning { color: #b45309; }
    .ca-dp-status-btn-label { font-size: 12px; }

    /* Comment field (not-performed / deferred) */
    .ca-dp-task-comment-row { align-items: flex-start; margin-top: 2px; }
    .ca-dp-comment-field { flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .ca-dp-comment-label {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
      color: #64676a;
    }
    .ca-dp-comment-textarea {
      width: 100%; font-family: 'Inter', sans-serif; font-size: 13px;
      color: #282c2f; border: 1px solid #cbcccd; border-radius: 6px;
      padding: 6px 8px; resize: vertical; min-height: 52px;
      line-height: 1.5; outline: none;
      transition: border-color 0.12s;
    }
    .ca-dp-comment-textarea:focus { border-color: #1861f2; }
    .ca-dp-comment-textarea::placeholder { color: #9ea1a3; font-style: italic; }
    .ca-dp-comment-actions { display: flex; justify-content: flex-end; margin-top: 4px; }

    /* Actions dropdown */
    .ca-dp-actions-wrap { position: relative; flex-shrink: 0; }
    .ca-dp-actions-menu {
      position: absolute; top: calc(100% + 4px); right: 0; z-index: 120;
      background: #fff; border: 1px solid #edeeee; border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.12); min-width: 168px; padding: 4px 0;
    }
    .ca-dp-actions-item {
      display: flex; align-items: center; gap: 8px; width: 100%;
      padding: 8px 14px; background: none; border: none; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      text-align: left;
    }
    .ca-dp-actions-item:hover { background: #f0f4ff; }
    .ca-dp-actions-item--danger { color: #bc2426; }
    .ca-dp-actions-item--danger:hover { background: #fff5f5; }
    .ca-dp-actions-divider { height: 1px; background: #edeeee; margin: 3px 0; }

    /* Cancel confirmation — Figma DS_Dialog modal overlay */
    .ca-cancel-backdrop {
      position: fixed; inset: 0; z-index: 1050;
      background: rgba(48, 52, 55, 0.45);
      display: flex; align-items: center; justify-content: center;
    }
    .ca-cancel-dialog {
      background: #fff; border-radius: 16px;
      box-shadow: 0px 3px 18px rgba(48, 52, 55, 0.25);
      width: 400px; max-width: calc(100vw - 32px);
      padding: 0; overflow: hidden;
    }
    .ca-cancel-header {
      display: flex; align-items: flex-start; gap: 12px;
      padding: 24px 20px 16px;
    }
    .ca-cancel-header-icon {
      flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%;
      background: #fff3cd; display: flex; align-items: center; justify-content: center;
      color: #b45309;
    }
    .ca-cancel-header-text { flex: 1; min-width: 0; }
    .ca-cancel-title {
      font-family: 'Inter', sans-serif; font-size: 17px; font-weight: 600;
      color: #282c2f; margin: 0 0 6px; line-height: 1.3;
    }
    .ca-cancel-body {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      color: #4a4f53; margin: 0; line-height: 1.55;
    }
    .ca-cancel-close {
      flex-shrink: 0; width: 32px; height: 32px; border: none; background: none;
      cursor: pointer; border-radius: 8px; display: flex; align-items: center;
      justify-content: center; color: #64676a; padding: 0;
      transition: background 0.12s;
    }
    .ca-cancel-close:hover { background: #f0f2f3; }
    .ca-cancel-footer {
      display: flex; gap: 10px; padding: 12px 20px 20px;
      justify-content: flex-end;
    }
    .ca-cancel-btn {
      height: 40px; border-radius: 8px; border: none; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      padding: 0 20px; transition: opacity 0.12s, background 0.12s;
    }
    .ca-cancel-btn--primary {
      background: #c53030; color: #fff;
    }
    .ca-cancel-btn--primary:hover { background: #a52525; }
    .ca-cancel-btn--secondary {
      background: #f0f2f3; color: #282c2f;
    }
    .ca-cancel-btn--secondary:hover { background: #e0e3e5; }

    /* Billing code row */
    .ca-dp-billing-chip {
      display: inline-flex; align-items: center;
      background: #eef3fe; color: #1861f2; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
      padding: 2px 8px; letter-spacing: 0.3px;
    }
    .ca-dp-billing-duration {
      font-weight: 400; color: #4a4f53; font-size: 11px;
    }

    /* Time spent row */
    .ca-dp-task-time-row { align-items: center; }
    .ca-dp-time-spent-field {
      display: flex; align-items: center; gap: 6px;
    }
    .ca-dp-time-input {
      width: 64px; height: 28px; border: 1px solid #cbcccd; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      padding: 0 8px; text-align: right; outline: none;
      transition: border-color 0.12s;
    }
    .ca-dp-time-input:focus { border-color: #1861f2; }
    .ca-dp-time-input::placeholder { color: #9ea1a3; text-align: center; }
    .ca-dp-time-unit {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
    }

    /* Occurrence list */
    .ca-dp-occurrence-list { display: flex; flex-direction: column; }
    .ca-dp-occurrence-item { border-bottom: 1px solid #f0f2f3; }
    .ca-dp-occurrence-item:last-child { border-bottom: none; }
    .ca-dp-occ-count {
      margin-left: auto; font-family: 'Inter', sans-serif;
      font-size: 12px; font-weight: 400; color: #64676a;
    }
    .ca-dp-occ-datetime {
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500; color: #282c2f;
    }
    .ca-dp-occ-executor {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
    }
    .ca-dp-footer {
      display: flex; flex-direction: column; gap: 8px;
      padding: 10px 16px 12px;
      border-top: 1px solid #edeeee;
      flex-shrink: 0; background: #fafafa;
    }
    .ca-dp-approval-radios {
      display: flex; align-items: center; gap: 20px;
    }
    .ca-dp-radio-label {
      display: flex; align-items: center; gap: 6px;
      font-family: 'Inter', sans-serif; font-size: 14px;
      color: #282c2f; cursor: pointer;
    }
    .ca-dp-radio-label input[type="radio"] {
      width: 16px; height: 16px; cursor: pointer; accent-color: #1861f2;
      flex-shrink: 0;
    }
    .ca-dp-footer-actions {
      display: flex; align-items: center; justify-content: flex-end; gap: 8px;
    }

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
export class CareActions implements OnChanges {
  /** When true, renders without the outer card and title row (for use inside a host module-card) */
  @Input() embedded = false;
  /** When set, all tabs/tables/schedule filter to this single patient */
  @Input() patientFilter?: { name: string; pid: string };

  private ordersService = inject(OrdersService);
  private modalService  = inject(NgbModal);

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
    this.expandedPatients[pid] = !(this.expandedPatients[pid] ?? true);
  }

  ngOnChanges(): void {
    if (this.patientFilter) {
      // In single-patient mode: always use patient view on the schedule
      this.schedView = 'patient';
      this.selectedPatientPid = this.patientFilter.pid;
      this.expandedPatients[this.patientFilter.pid] = true;
    }
  }

  // ── Filtered / display getters ────────────────────────────────────────────────
  // Use 'Anna Müller' rows as the mock base for any single-patient view, remapping name/pid.

  get orders():        OrderRow[]       { return this.ordersService.caOrders(); }
  get taskRows():      TaskRow[]        { return this.ordersService.caTaskRows(); }
  get schedPatients(): SchedulePatient[]{ return this.ordersService.caSchedPatients(); }
  get schedTasks():    ScheduleTask[]   { return this.ordersService.caSchedTasks(); }

  get displayOrders(): OrderRow[] {
    if (!this.patientFilter) return this.orders;
    return this.orders
      .filter(o => o.patient === 'Anna Müller')
      .map(o => ({ ...o, patient: this.patientFilter!.name, pid: this.patientFilter!.pid }));
  }

  get displayTaskRows(): TaskRow[] {
    if (!this.patientFilter) return this.taskRows;
    return this.taskRows
      .filter(t => t.patient === 'Anna Müller')
      .map(t => ({ ...t, patient: this.patientFilter!.name, pid: this.patientFilter!.pid }));
  }

  get displaySchedTasks(): ScheduleTask[] {
    if (!this.patientFilter) return this.schedTasks;
    return this.schedTasks
      .filter(t => t.patient === 'Anna Müller')
      .map(t => ({ ...t, patient: this.patientFilter!.name, pid: this.patientFilter!.pid }));
  }

  get displayVisibleSchedPatients(): SchedulePatient[] {
    if (this.patientFilter) {
      return [{ name: this.patientFilter.name, pid: this.patientFilter.pid, hasIfNeeded: true, severity: undefined }];
    }
    if (this.schedView === 'unit') return this.schedPatients;
    return this.schedPatients.filter(p => p.pid === this.selectedPatientPid);
  }

  get visibleSchedPatients(): SchedulePatient[] {
    if (this.schedView === 'unit') return this.schedPatients;
    return this.schedPatients.filter(p => p.pid === this.selectedPatientPid);
  }

  getSelectedPatient(): SchedulePatient | undefined {
    return this.schedPatients.find(p => p.pid === this.selectedPatientPid);
  }

  getPatientSchedTasks(pid: string): ScheduleTask[] {
    return this.displaySchedTasks.filter(t => t.pid === pid && !t.ifNeeded);
  }

  getPatientIfNeededTasks(pid: string): ScheduleTask[] {
    return this.displaySchedTasks.filter(t => t.pid === pid && t.ifNeeded === true);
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

  // ── Order detail panel ────────────────────────────────────────────────────
  selectedOrder:       OrderRow   | null = null;
  selectedOrderDetail: OrderDetail | null = null;

  // ── Task row detail panel ────────────────────────────────────────────────
  selectedTaskRow:           TaskRow | null = null;
  taskCommentSaved           = false;
  expandedOccurrenceIdx:     number | null  = null;
  savedOccurrenceCommentIdx: number | null  = null;

  openTaskDetail(task: TaskRow): void {
    this.selectedTaskRow           = task;
    this.taskCommentSaved          = false;
    this.expandedOccurrenceIdx     = null;
    this.savedOccurrenceCommentIdx = null;
  }

  closeTaskDetail(): void {
    this.selectedTaskRow           = null;
    this.taskCommentSaved          = false;
    this.expandedOccurrenceIdx     = null;
    this.savedOccurrenceCommentIdx = null;
  }

  setTaskRowStatus(task: TaskRow, status: TaskRow['status']): void {
    task.status           = status;
    this.taskCommentSaved = false;
  }

  occurrenceRecordedCount(task: TaskRow): number {
    return (task.occurrences ?? []).filter(o => o.status !== 'planned').length;
  }

  openOrderDetail(order: OrderRow): void {
    this.selectedOrder       = order;
    this.selectedOrderDetail = this.ordersService.getOrderDetail(order);
    this.expandedTaskIdx     = null;
    this.savedCommentTaskIdx = null;
    this.actionsMenuOpen     = false;
    this.cancelConfirmOpen   = false;
  }

  closeOrderDetail(): void {
    this.selectedOrder       = null;
    this.selectedOrderDetail = null;
    this.expandedTaskIdx     = null;
    this.savedCommentTaskIdx = null;
    this.actionsMenuOpen     = false;
    this.cancelConfirmOpen   = false;
  }

  actionsMenuOpen   = false;
  cancelConfirmOpen = false;

  openCancelConfirm(): void {
    this.cancelConfirmOpen = true;
  }

  confirmCancelOrder(): void {
    if (!this.selectedOrder) return;
    this.ordersService.cancelOrder(this.selectedOrder.id);
    this.cancelConfirmOpen = false;
    this.closeOrderDetail();
  }

  openEditOrder(): void {
    if (!this.selectedOrder || !this.selectedOrderDetail) return;
    const ref = this.modalService.open(CreateOrderModal, {
      size: 'xl',
      scrollable: true,
      centered: true,
    });
    const detail = this.selectedOrderDetail;
    ref.componentInstance.editMode      = true;
    ref.componentInstance.editingDetail = detail;
    ref.componentInstance.patient = {
      name: this.selectedOrder.patient,
      pid:  this.selectedOrder.pid,
    };
    ref.closed.subscribe((result: CreatedOrder) => {
      if (!this.selectedOrder) return;
      this.ordersService.updateOrderDetail(this.selectedOrder.id, result, detail);
      // Refresh the panel from the service
      this.selectedOrderDetail = this.ordersService.getOrderDetail(this.selectedOrder);
      this.expandedTaskIdx     = null;
    });
  }

  expandedTaskIdx: number | null = null;

  toggleTaskExpand(idx: number): void {
    this.expandedTaskIdx = this.expandedTaskIdx === idx ? null : idx;
  }

  setDetailTaskStatus(task: import('../orders.service').OrderDetailTask, status: 'planned' | 'completed' | 'overdue' | 'not-performed' | 'deferred'): void {
    task.status = status;
    // Clear saved indicator when status changes
    this.savedCommentTaskIdx = null;
  }

  savedCommentTaskIdx: number | null = null;

  saveTaskComment(idx: number): void {
    this.savedCommentTaskIdx = idx;
  }

  markSchedTask(newStatus: 'completed' | 'not-performed' | 'overdue'): void {
    if (!this.activeSchedTask) return;
    this.ordersService.updateSchedTaskStatus(this.activeSchedTask.id, newStatus);
    this.closeExecPanel();
  }

  schedStatusLabel(status: string): string {
    return ({ planned:'Planned', completed:'Completed', 'not-performed':'Not performed', overdue:'Overdue' } as Record<string,string>)[status] ?? status;
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.showColumnConfig = false;
  }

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

  statusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      'new': 'ca-badge-new', 'in-progress': 'ca-badge-inprogress',
      'completed': 'ca-badge-completed', 'pending': 'ca-badge-pending', 'cancelled': 'ca-badge-cancelled',
      'not-performed': 'ca-badge-cancelled', 'deferred': 'ca-badge-pending',
    };
    return map[status] ?? '';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress', 'completed': 'Completed',
      'pending': 'Pending', 'cancelled': 'Cancelled',
      'not-performed': 'Not performed', 'deferred': 'Deferred',
    };
    return map[status] ?? status;
  }
}
