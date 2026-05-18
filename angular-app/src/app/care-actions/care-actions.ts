/*
  ASSUMPTIONS AND DEFERRALS
  - Status pills use pill button style with colored dot (Figma LOP-order-statuses colors).
  - Critical rows: 4px red (#d82f33) left border strip; last critical row has 2px solid #86888b bottom border separator.
  - Rows alternate white / #f6f6f7 (ca-row-alt on odd indices).
  - "28 orders" count is static mock.
  - Print/settings icon buttons use inline SVG (Figma CDN URLs expire).
  - Sort arrows on "Time" column are active; others are hover-only decorative.
  - Filter chips have × close buttons but no remove logic (prototype).
  - Data (patient names, PIDs) mocked from Figma screenshot.
  - "Order type" merged as subtitle in "Order name" cell (no separate column).
  - "Deadline" column hidden (not shown in Figma 204:16955 view).
*/
import { Component, Input, Output, EventEmitter, OnChanges, inject, HostListener, ViewChild, TemplateRef } from '@angular/core';
import { NgFor, NgIf, NgTemplateOutlet, LowerCasePipe } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { NgbModal, NgbModalRef, NgbAccordionModule, NgbAlert } from '@ng-bootstrap/ng-bootstrap';
import { SpineBadge, SpineStatusBadge, SpineToastService } from '@spine/web-theme';
import type { SpineSemanticColors } from '@spine/web-theme';
import { OrdersService } from '../orders.service';
import type { ScheduleTask, SchedulePatient, TaskRow, TaskOccurrence, OrderRow, OrderDetail } from '../orders.service';
import { CreateOrderModal } from '../create-order-modal/create-order-modal';
import type { CreatedOrder } from '../create-order-modal/create-order-modal';
import { OverdueTasksModal } from '../overdue-tasks-modal/overdue-tasks-modal';

@Component({
  selector: 'app-care-actions',
  standalone: true,
  imports: [NgFor, NgIf, NgTemplateOutlet, LowerCasePipe, FormsModule, NgbAccordionModule, NgbAlert, SpineBadge, SpineStatusBadge],
  template: `
    <div class="ca-outer" *ngIf="!embedded">
      <div class="card ca-card">
        <div class="card-body p-0 d-flex flex-column h-100">

          <!-- Title row -->
          <div class="px-3 pt-3 pb-2 flex-shrink-0 d-flex align-items-center justify-content-between">
            <h2 class="ca-title mb-0">Care Actions</h2>
            <button type="button" class="ca-module-close" aria-label="Close module" (click)="closeModule()">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.0606 16L21.5303 11.5303C21.8233 11.2376 21.8233 10.7625 21.5303 10.4697C21.2374 10.1768 20.7627 10.1768 20.4698 10.4697L16 14.9395L11.5303 10.4697C11.2373 10.1768 10.7627 10.1768 10.4697 10.4697C10.1768 10.7624 10.1768 11.2375 10.4697 11.5303L14.9395 16L10.4697 20.4698C10.1768 20.7625 10.1768 21.2376 10.4697 21.5303C10.6162 21.6768 10.8081 21.7501 11 21.7501C11.1918 21.7501 11.3838 21.6768 11.5302 21.5303L16 17.0606L20.4697 21.5303C20.6162 21.6768 20.8081 21.7501 21 21.7501C21.1918 21.7501 21.3838 21.6768 21.5302 21.5303C21.8232 21.2376 21.8232 20.7625 21.5302 20.4698L17.0606 16Z" fill="#282C2F"/></svg>
            </button>
          </div>

          <ng-container *ngTemplateOutlet="caContent"></ng-container>
        </div>
      </div>
    </div>

    <!-- Embedded mode -->
    <div class="ca-embedded" *ngIf="embedded">
      <div class="px-3 pt-3 pb-2 flex-shrink-0 d-flex align-items-center justify-content-between">
        <h2 class="ca-title mb-0">Care Actions</h2>
        <button type="button" class="ca-module-close" aria-label="Close module" (click)="closeModule()">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.0606 16L21.5303 11.5303C21.8233 11.2376 21.8233 10.7625 21.5303 10.4697C21.2374 10.1768 20.7627 10.1768 20.4698 10.4697L16 14.9395L11.5303 10.4697C11.2373 10.1768 10.7627 10.1768 10.4697 10.4697C10.1768 10.7624 10.1768 11.2375 10.4697 11.5303L14.9395 16L10.4697 20.4698C10.1768 20.7625 10.1768 21.2376 10.4697 21.5303C10.6162 21.6768 10.8081 21.7501 11 21.7501C11.1918 21.7501 11.3838 21.6768 11.5302 21.5303L16 17.0606L20.4697 21.5303C20.6162 21.6768 20.8081 21.7501 21 21.7501C21.1918 21.7501 21.3838 21.6768 21.5302 21.5303C21.8232 21.2376 21.8232 20.7625 21.5302 20.4698L17.0606 16Z" fill="#282C2F"/></svg>
        </button>
      </div>
      <ng-container *ngTemplateOutlet="caContent"></ng-container>
    </div>

    <ng-template #caContent>
          <div class="ca-tabs-row px-3" [class.ca-tabs-row--schedule]="activeTab === 'schedule'">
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
            <!-- Schedule toolbar — right side of tab row, only shown on Schedule tab -->
            <ng-container *ngIf="activeTab === 'schedule'">
              <div class="ca-sched-tab-toolbar">
                <div class="ca-search-wrap" style="min-width:160px;max-width:200px">
                  <input type="text" class="form-control ca-search" placeholder="Search">
                </div>
                <div style="position:relative">
                  <button type="button" class="btn btn-secondary btn-sm ca-sched-v2-dd-btn"
                          (click)="unitDropdownOpen = !unitDropdownOpen">
                    {{ selectedUnitsLabel }} <svg width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
                  </button>
                  <div class="ca-sched-unit-dd-panel" *ngIf="unitDropdownOpen">
                    <label *ngFor="let u of allSchedUnits" class="ca-sched-dd-option">
                      <input type="checkbox" class="form-check-input me-2"
                             [checked]="isUnitSelected(u)"
                             (change)="toggleUnitFilter(u)">{{ u }}
                    </label>
                  </div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm ca-sched-v2-dd-btn">12H <svg width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg></button>
                <button type="button" class="btn btn-secondary btn-sm d-flex align-items-center gap-1" (click)="goSchedToday()">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  Today
                </button>
                <button type="button" class="btn btn-secondary btn-sm ca-sched-nav-btn" (click)="prevSchedDay()" aria-label="Previous day">
                  <svg width="7" height="12" viewBox="0 0 7 12" fill="none"><path d="M6 1L1 6l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <div class="ca-sched-date-field">
                  <span class="ca-sched-date-text">{{ formatSchedDate(schedDate) }}</span>
                  <i class="icon icon-edit icon-size-1 ca-sched-date-edit"></i>
                </div>
                <button type="button" class="btn btn-secondary btn-sm ca-sched-nav-btn" (click)="nextSchedDay()" aria-label="Next day">
                  <svg width="7" height="12" viewBox="0 0 7 12" fill="none"><path d="M1 1l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <button type="button" class="btn btn-secondary btn-sm px-2" style="font-size:18px;line-height:1" title="More options">&#8943;</button>
              </div>
            </ng-container>
            <div class="ca-tab ca-tab-filler" *ngIf="activeTab !== 'schedule'"></div>
          </div>


          <!-- ── Overdue tasks banner ─────────────────────────────────────── -->
          <ngb-alert *ngIf="showOverdueBanner" type="warning" [dismissible]="false" class="ca-overdue-alert mb-0">
            <svg class="flex-shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M8 1.5L14.5 13.5H1.5L8 1.5Z" fill="#E07000" stroke="#E07000" stroke-width="1.1" stroke-linejoin="round"/>
              <path d="M8 6.5V9.5" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="8" cy="11.5" r="0.75" fill="white"/>
            </svg>
            There are {{ overdueTaskCount }} overdue task{{ overdueTaskCount === 1 ? '' : 's' }}.
            <button type="button" class="ca-overdue-link" (click)="goToOverdueTasks()">See overdue tasks</button>
            <button type="button" class="ca-overdue-close" aria-label="Close" (click)="showOverdueBanner = false">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </ngb-alert>

          <!-- Filter row 1: search + filter + action buttons -->
          <div *ngIf="activeTab !== 'schedule'" class="d-flex align-items-center gap-2 px-3 py-2 flex-shrink-0">
            <div class="ca-search-wrap">
              <input type="text" class="form-control form-control-sm ca-search"
                     placeholder="Søk" aria-label="Search" #searchInput />
              <button type="button" class="ca-search-clear" aria-label="Clear search"
                      (click)="searchInput.value = ''">×</button>
            </div>
            <!-- Filter button with dropdown panel -->
            <div class="ca-filter-wrap" style="position:relative">
              <button type="button" class="btn btn-icon btn-sm"
                      [class.btn-secondary]="!anyFilterActive"
                      [class.btn-primary]="anyFilterActive"
                      aria-label="Show filters"
                      (click)="showFilterPanel = !showFilterPanel; $event.stopPropagation()">
                <span class="icon icon-filter icon-size-3"></span>
              </button>
              <div class="ca-filter-panel" *ngIf="showFilterPanel" (click)="$event.stopPropagation()">
                <div class="ca-fp-item" (click)="toggleAssignedToMe()">
                  <input type="checkbox" class="ca-fp-check" [checked]="filterAssignedToMe" (click)="$event.stopPropagation()">
                  <span>Assigned to me</span>
                </div>
                <div class="ca-fp-item" (click)="toggleAssignedByMe()">
                  <input type="checkbox" class="ca-fp-check" [checked]="filterAssignedByMe" (click)="$event.stopPropagation()">
                  <span>Assigned by me</span>
                </div>
                <div class="ca-fp-item" (click)="toggleDueTodayFilter()">
                  <input type="checkbox" class="ca-fp-check" [checked]="filterDueToday" (click)="$event.stopPropagation()">
                  <span>Due today</span>
                </div>
                <ng-container *ngIf="activeTab === 'orders'">
                  <div class="ca-fp-item ca-fp-item--expandable" (click)="showOrderTypeSub = !showOrderTypeSub; $event.stopPropagation()">
                    <span>Order types</span>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" [style.transform]="showOrderTypeSub ? 'rotate(0deg)' : 'rotate(-90deg)'" style="transition:transform 150ms;flex-shrink:0">
                      <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>
                  <ng-container *ngIf="showOrderTypeSub">
                    <div *ngFor="let ot of allOrderTypes" class="ca-fp-sub-item"
                         (click)="toggleOrderType(ot); $event.stopPropagation()">
                      <input type="checkbox" class="ca-fp-check" [checked]="filterOrderTypes.has(ot)" (click)="$event.stopPropagation()">
                      <span>{{ ot }}</span>
                    </div>
                  </ng-container>
                </ng-container>
              </div>
            </div>
            <ng-container *ngIf="activeTab === 'orders'">
              <span *ngIf="filterAssignedToMe" spineBadge color="gray">Assigned to me <button class="chip-close" aria-label="Remove" (click)="filterAssignedToMe = false; $event.stopPropagation()">×</button></span>
              <span *ngIf="filterAssignedByMe" spineBadge color="gray">Assigned by me <button class="chip-close" aria-label="Remove" (click)="filterAssignedByMe = false; $event.stopPropagation()">×</button></span>
              <span *ngIf="filterDueToday" spineBadge color="gray">Due today <button class="chip-close" aria-label="Remove" (click)="filterDueToday = false; $event.stopPropagation()">×</button></span>
              <span *ngFor="let ot of filterOrderTypesArray" spineBadge color="gray">{{ ot }} <button class="chip-close" aria-label="Remove" (click)="toggleOrderType(ot); $event.stopPropagation()">×</button></span>
            </ng-container>
            <ng-container *ngIf="activeTab === 'tasks'">
              <span *ngIf="filterAssignedToMe" spineBadge color="gray">Assigned to me <button class="chip-close" aria-label="Remove" (click)="filterAssignedToMe = false; $event.stopPropagation()">×</button></span>
              <span *ngIf="filterAssignedByMe" spineBadge color="gray">Assigned by me <button class="chip-close" aria-label="Remove" (click)="filterAssignedByMe = false; $event.stopPropagation()">×</button></span>
              <span *ngIf="filterDueToday" spineBadge color="gray">Due today <button class="chip-close" aria-label="Remove" (click)="filterDueToday = false; $event.stopPropagation()">×</button></span>
            </ng-container>
            <div class="flex-grow-1"></div>
            <button type="button" class="btn btn-secondary btn-sm flex-shrink-0" (click)="clearFilters()">Clear filters</button>
            <button type="button" class="btn btn-primary btn-sm flex-shrink-0" *ngIf="patientFilter" (click)="openNewOrder()">+ New order</button>
          </div>

          <!-- Toolbar row 2: count + print/settings icons -->
          <div *ngIf="activeTab !== 'schedule'" class="d-flex align-items-center px-3 pb-2 flex-shrink-0">
            <span class="ca-order-count">{{ activeTab === 'tasks' ? (displayTaskRows.length + ' tasks') : (displayOrders.length + ' orders') }}</span>
            <div class="flex-grow-1"></div>
            <button type="button" class="btn btn-secondary btn-icon btn-sm me-1" aria-label="Print">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9V3h12v6" stroke="#282c2f" stroke-width="1.5" stroke-linejoin="round"/><rect x="2" y="9" width="20" height="10" rx="2" stroke="#282c2f" stroke-width="1.5"/><rect x="6" y="15" width="12" height="6" stroke="#282c2f" stroke-width="1.5"/><circle cx="18" cy="13" r="1" fill="#282c2f"/></svg>
            </button>
            <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Column settings">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="3" stroke="#282c2f" stroke-width="1.5"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke="#282c2f" stroke-width="1.5"/></svg>
            </button>
          </div>

          <!-- Orders table — Spine .table, alternating rows match Figma --table-row-alt (#f6f6f7) -->
          <div class="ca-orders-area" *ngIf="activeTab === 'orders'">
            <div class="ca-table-scroll">
            <table class="table ca-striped-table mb-0" style="table-layout:auto">
              <thead>
                <tr>
                  <th *ngIf="visibleColumns['created']" scope="col" class="ca-th-sort"
                      [class.ca-th-filter-active]="filterDueToday"
                      (click)="sortOrdersBy('deadline')">
                    <span>Due time</span>
                    <span class="ca-sort-icons">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='deadline' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='deadline' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['patient']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('patient')">
                    <span>Patient</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='patient' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='patient' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['orderName']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('orderName')">
                    <span>Order name</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='orderName' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='orderName' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['status']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('status')">
                    <span>Status</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='status' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='status' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['tasks']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('tasks')">
                    <span>Tasks/orders</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='tasks' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='tasks' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['unit']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('unit')">
                    <span>Executing unit</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='unit' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='unit' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['assignedTo']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('assignedTo')">
                    <span>Responsible clinician</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='assignedTo' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='assignedTo' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                  <th *ngIf="visibleColumns['createdBy']" scope="col" class="ca-th-sort" (click)="sortOrdersBy('createdBy')">
                    <span>Assigned by</span>
                    <span class="ca-sort-icons ca-sort-icons--hover">
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='createdBy' && orderSortDir==='asc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 0L8 5H0L4 0Z" fill="currentColor"/></svg>
                      <svg class="ca-sort-arrow" [class.ca-sort-active]="orderSortCol==='createdBy' && orderSortDir==='desc'" width="8" height="5" viewBox="0 0 8 5"><path d="M4 5L0 0H8L4 5Z" fill="currentColor"/></svg>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <ng-container *ngFor="let order of displayOrders; let i = index">
                <tr [class.ca-row-critical]="order.severity === 'critical'"
                    [class.ca-row-critical-last]="order.severity === 'critical' && !displayOrders[i+1]?.severity"
                    [class.ca-row-alt]="i % 2 === 1"
                    [class.ca-row-selected]="selectedOrder?.id === order.id"
                    style="cursor:pointer"
                    (click)="openOrderDetail(order)">
                  <td *ngIf="visibleColumns['created']">{{ order.deadline }}<span *ngIf="isOrderOverdue(order)" class="ca-overdue-dot-wrap"><span class="ca-overdue-dot"></span><span class="ca-overdue-tip">{{ orderOverdueLabel(order) }}</span></span></td>
                  <td *ngIf="visibleColumns['patient']" class="ca-td-patient">
                    <div class="ca-patient-name">{{ order.patient }}</div>
                    <div class="ca-patient-pid">{{ order.pid }}</div>
                  </td>
                  <td *ngIf="visibleColumns['orderName']" class="ca-td-order-name">
                    <div class="ca-order-name-primary">{{ order.orderName }}</div>
                    <div class="ca-order-name-secondary">{{ order.orderType }}</div>
                  </td>
                  <td *ngIf="visibleColumns['status']" class="ca-td-status">
                    <span class="ca-status-pill ca-status-pill--readonly">
                      <span class="ca-status-icon" [innerHTML]="statusIcon(order.status)"></span>
                      {{ statusLabel(order.status) }}
                    </span>
                  </td>
                  <td *ngIf="visibleColumns['tasks']" class="ca-td-tasks">
                    <span *ngIf="order.severity === 'critical'" class="ca-tasks-warn">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="7" fill="#d82f33"/><path d="M8 4.5v3.5" stroke="white" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11" r="0.875" fill="white"/></svg>
                    </span>
                    <strong>{{ order.tasks }}</strong> tasks completed
                  </td>
                  <td *ngIf="visibleColumns['unit']">
                    <select class="form-select form-select-sm ca-unit-select">
                      <option>{{ order.unit }}</option>
                    </select>
                  </td>
                  <td *ngIf="visibleColumns['assignedTo']">{{ order.assignedTo }}</td>
                  <td *ngIf="visibleColumns['createdBy']">{{ order.createdBy }}</td>
                </tr>
                </ng-container>
              </tbody>
            </table>
            </div><!-- /.ca-table-scroll -->

            <!-- ===== ORDER DETAIL PANEL ===== -->
            <div class="ca-detail-panel" *ngIf="selectedOrder && selectedOrderDetail">
              <!-- Header bar -->
              <div class="ca-dp-header">
                <span class="ca-dp-panel-label">Order task list</span>
                <button type="button" class="ca-dp-close" aria-label="Close" (click)="closeOrderDetail()">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M14 4L4 14M4 4l10 10" stroke="#282C2F" stroke-width="1.5" stroke-linecap="round"/></svg>
                </button>
              </div>

              <!-- Order name + type + Actions button -->
              <div class="ca-dp-subtitle-row">
                <span class="ca-dp-order-name">{{ selectedOrder.orderName }}</span>
                <span class="ca-dp-order-type">&nbsp;· {{ selectedOrder.orderType }}</span>
                <div class="ca-dp-actions-wrap">
                  <button type="button" class="ca-dp-actions-btn"
                          (click)="actionsMenuOpen = !actionsMenuOpen">
                    Actions
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 10l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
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

              <!-- Date / creator meta -->
              <div class="ca-dp-meta">
                <span class="ca-dp-meta-text">{{ selectedOrderDetail.createdAt }}&nbsp;&nbsp;&nbsp;{{ selectedOrderDetail.createdBy }}</span>
              </div>
              <!-- Cancel confirmation modal overlay -->
              <div class="ca-cancel-backdrop" *ngIf="cancelConfirmOpen" (click)="cancelConfirmOpen = false">
                <div class="ca-cancel-dialog" (click)="$event.stopPropagation()">
                  <div class="ca-cancel-header">
                    <span class="ca-cancel-header-icon">
                      <span class="icon icon-status-warning icon-size-3"></span>
                    </span>
                    <div class="ca-cancel-header-text">
                      <p class="ca-cancel-title">Cancel order?</p>
                      <p class="ca-cancel-body">Tasks that have not yet been performed will be marked as cancelled. This action cannot be undone.</p>
                    </div>
                    <button type="button" class="ca-cancel-close" aria-label="Close" (click)="cancelConfirmOpen = false">
                      <span class="icon icon-cancel-small icon-size-3"></span>
                    </button>
                  </div>
                  <div class="ca-cancel-footer">
                    <button type="button" class="ca-cancel-btn ca-cancel-btn--primary" (click)="confirmCancelOrder()">Yes, cancel order</button>
                    <button type="button" class="ca-cancel-btn ca-cancel-btn--secondary" (click)="cancelConfirmOpen = false">Keep order</button>
                  </div>
                </div>
              </div>

              <!-- Severity badge -->
              <div class="ca-dp-severity-badge"
                   *ngIf="selectedOrderDetail.urgency === 'Critical' || selectedOrderDetail.urgency === 'Immediate'">
                {{ selectedOrderDetail.urgency }}
              </div>

              <!-- Patient + Due time + Description + Default schedule info card -->
              <div class="ca-dp-info-card">
                <div class="ca-dp-info-row">
                  <span class="ca-dp-info-label">Patient</span>
                  <span class="ca-dp-info-value">{{ selectedOrder.pid }} {{ selectedOrder.patient }}</span>
                </div>
                <div class="ca-dp-info-row">
                  <span class="ca-dp-info-label">Due time</span>
                  <span class="ca-dp-info-value">{{ selectedOrder.deadline }}</span>
                </div>
                <div class="ca-dp-info-row ca-dp-info-row--clinical" *ngIf="selectedOrderDetail.description">
                  <span class="ca-dp-info-label">Description</span>
                  <span class="ca-dp-info-value ca-dp-info-value--muted">{{ selectedOrderDetail.description }}</span>
                </div>
                <div class="ca-dp-info-row" *ngIf="selectedOrderDetail.defaultSchedule">
                  <span class="ca-dp-info-label">Default schedule</span>
                  <span class="ca-dp-info-value">{{ selectedOrderDetail.defaultSchedule }}</span>
                </div>
              </div>

              <!-- Scrollable body -->
              <div class="ca-dp-body">

                <!-- ── Next tasks section ── -->
                <div class="ca-dp-section">
                  <div class="ca-dp-section-title">
                    Next tasks
                    <button type="button" class="ca-dp-add-task-btn ms-auto" aria-label="Add task">
                      <span class="icon icon-add icon-size-3"></span>
                    </button>
                  </div>
                  <div class="ca-dp-tasks-hint" *ngIf="nextTasks(selectedOrderDetail.tasks).length === 0">
                    No upcoming tasks.
                  </div>

                  <!-- ngbAccordion: bordered Spine style -->
                  <div ngbAccordion [closeOthers]="true" class="ca-dp-task-accordion accordion-bordered">
                    <div ngbAccordionItem [destroyOnHide]="false"
                         *ngFor="let t of nextTasks(selectedOrderDetail.tasks); let ti = index">

                      <!-- Header (rendered as button by ngb) -->
                      <h2 ngbAccordionHeader class="ca-dp-acc-header">
                        <button ngbAccordionButton class="ca-dp-acc-btn">
                          <span class="ca-dp-task-status-icon ca-status-icon" [innerHTML]="statusIcon(t.status)"></span>
                          <span class="ca-dp-task-name">{{ t.name }}</span>
                          <span class="ca-dp-task-sched" *ngIf="t.schedTimes && t.schedTimes.length > 0 && t.freq !== 'If needed'">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.75" stroke="#64676a" stroke-width="1.5"/><path d="M12 7.5v4.5l3 3" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                            <span class="ca-dp-task-next">next: {{ t.schedTimes[0] }}</span>
                          </span>
                          <span class="ca-dp-task-freq-label" *ngIf="t.freq && t.freq !== 'If needed'">{{ t.freq }}</span>
                          <span class="ca-dp-task-ifneeded" *ngIf="t.freq === 'If needed'">if needed</span>
                        </button>
                      </h2>

                      <!-- Body -->
                      <div ngbAccordionCollapse>
                        <div ngbAccordionBody>
                          <ng-template>
                            <div class="ca-dp-task-detail">
                              <!-- Schedule section -->
                              <div class="ca-dp-sched-section" *ngIf="t.schedTimes && t.schedTimes.length > 0">
                                <div class="ca-dp-sched-header">
                                  <span class="ca-dp-sched-title">Schedule</span>
                                </div>
                                <div class="ca-dp-sched-chips">
                                  <span class="ca-dp-freq-chip">{{ t.freq }}</span>
                                  <ng-container *ngFor="let st of t.schedTimes">
                                    <span class="ca-dp-sched-sep">Starts</span>
                                    <span class="ca-dp-sched-chip">{{ st }}</span>
                                  </ng-container>
                                  <button type="button" class="ca-dp-sched-edit-btn" aria-label="Edit schedule">
                                    <i class="icon icon-edit icon-size-1"></i>
                                  </button>
                                </div>
                              </div>

                              <!-- Status row -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Status:</span>
                                <div class="ca-dp-detail-value">
                                  <select class="ca-dp-select" [value]="t.status"
                                          (change)="onOrderTaskStatusChange($event, t, ti)">
                                    <option value="new">New</option>
                                    <option value="in-progress">In progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="not-performed">Not performed</option>
                                    <option value="deferred">Deferred</option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                </div>
                              </div>

                              <!-- Reason (always read-only — captured via modal before status is applied) -->
                              <ng-container *ngIf="t.status === 'cancelled' || t.status === 'deferred' || t.status === 'not-performed'">
                                <div class="ca-dp-detail-row">
                                  <span class="ca-dp-detail-label">
                                    {{ t.status === 'not-performed' ? 'Reason not performed' : t.status === 'deferred' ? 'Reason for deferral' : 'Reason for cancellation' }}:
                                  </span>
                                  <span class="ca-dp-detail-value ca-dp-detail-text">{{ t.comment || '—' }}</span>
                                </div>
                              </ng-container>

                              <!-- Responsible clinician -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Responsible clinician</span>
                                <div class="ca-dp-detail-value">
                                  <input type="text" class="ca-dp-text-input"
                                         [value]="t.responsibleClinician || t.assignee || ''"
                                         placeholder="—" readonly />
                                </div>
                              </div>

                              <!-- Billing -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Billing</span>
                                <div class="ca-dp-detail-value">
                                  <select class="ca-dp-select">
                                    <option value="">Not coded</option>
                                    <option *ngIf="t.billingCode" [value]="t.billingCode" selected>
                                      {{ t.billingCode }}<ng-container *ngIf="t.billingDuration"> · {{ t.billingDuration }} min</ng-container>
                                    </option>
                                  </select>
                                </div>
                              </div>

                              <!-- Estimated time -->
                              <div class="ca-dp-detail-row" *ngIf="t.estimatedTime">
                                <span class="ca-dp-detail-label">Estimated time:</span>
                                <div class="ca-dp-detail-value"><div class="ca-dp-field-readonly">{{ t.estimatedTime }} minutes</div></div>
                              </div>

                              <!-- Time spent -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Time spent:</span>
                                <div class="ca-dp-detail-value ca-dp-time-wrap">
                                  <input type="number" min="0" max="999" class="ca-dp-time-input"
                                         placeholder="—" [(ngModel)]="t.timeSpent" />
                                  <span class="ca-dp-time-unit">min</span>
                                </div>
                              </div>
                            </div>
                          </ng-template>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                <!-- ── Performed tasks section ── -->
                <div class="ca-dp-section ca-dp-performed-section" *ngIf="performedTasks(selectedOrderDetail.tasks).length > 0">
                  <!-- Section collapse toggle -->
                  <button type="button" class="ca-dp-collapsible-header"
                          (click)="performedTasksCollapsed = !performedTasksCollapsed"
                          [attr.aria-expanded]="!performedTasksCollapsed">
                    <span>Performed tasks</span>
                    <span class="ca-dp-collapsible-count">{{ performedTasks(selectedOrderDetail.tasks).length }}</span>
                    <span class="ca-dp-collapsible-chevron"
                          [class.ca-dp-collapsible-chevron--open]="!performedTasksCollapsed">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </span>
                  </button>

                  <!-- Accordion list matching Next tasks style -->
                  <div class="ca-dp-task-accordion accordion-bordered" *ngIf="!performedTasksCollapsed">
                    <div class="accordion-item"
                         *ngFor="let t of performedTasks(selectedOrderDetail.tasks); let pi = index">
                      <!-- Header -->
                      <h2 class="accordion-header" style="margin:0;padding:0">
                        <button type="button"
                                class="ca-dp-acc-btn ca-dp-perf-btn accordion-button"
                                [class.collapsed]="expandedPerformedIdx !== pi"
                                (click)="expandedPerformedIdx = expandedPerformedIdx === pi ? null : pi">
                          <span class="ca-status-icon" style="width:20px;height:20px;flex-shrink:0" [innerHTML]="statusIcon(t.status)"></span>
                          <span class="ca-dp-task-name" style="flex:1;min-width:0">{{ t.name }}</span>
                          <span class="ca-dp-perf-date" *ngIf="t.performedAt">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.75" stroke="#64676a" stroke-width="1.5"/><path d="M12 7.5v4.5l3 3" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                            <span class="ca-dp-perf-date-val">{{ (t.performedAt || '').split(' ')[0] }}</span>
                            <span class="ca-dp-perf-time-val">{{ (t.performedAt || '').split(' ')[1] }}</span>
                          </span>
                          <span class="ca-dp-perf-chevron" [class.ca-dp-perf-chevron--open]="expandedPerformedIdx === pi">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                          </span>
                        </button>
                      </h2>
                      <!-- Body (read-only) -->
                      <div class="accordion-collapse collapse" [class.show]="expandedPerformedIdx === pi">
                        <div class="accordion-body">
                        <div class="ca-dp-perf-body">
                          <div class="ca-dp-perf-row">
                            <span class="ca-dp-perf-label">Performed by</span>
                            <span class="ca-dp-perf-value">{{ t.responsibleClinician || t.assignee || selectedOrderDetail.responsibleValue }}</span>
                          </div>
                          <div class="ca-dp-perf-row">
                            <span class="ca-dp-perf-label">Executing unit:</span>
                            <span class="ca-dp-perf-value">{{ selectedOrder.unit }}</span>
                          </div>
                          <div class="ca-dp-perf-row">
                            <span class="ca-dp-perf-label">Billing</span>
                            <span class="ca-dp-perf-value">
                              <ng-container *ngIf="t.billingCode">{{ t.billingCode }}<ng-container *ngIf="t.billingDuration"> · {{ t.billingDuration }} min</ng-container></ng-container>
                              <ng-container *ngIf="!t.billingCode">—</ng-container>
                            </span>
                          </div>
                          <div class="ca-dp-perf-row">
                            <span class="ca-dp-perf-label">Time spent</span>
                            <span class="ca-dp-perf-value">{{ t.timeSpent ? t.timeSpent + ' min' : '—' }}</span>
                          </div>
                          <div class="ca-dp-perf-row" *ngIf="t.measurement">
                            <span class="ca-dp-perf-label">Measurement</span>
                            <span class="ca-dp-perf-value">{{ t.measurement }}</span>
                          </div>
                          <div class="ca-dp-perf-row" *ngIf="t.completionNote">
                            <span class="ca-dp-perf-label">Completion note</span>
                            <span class="ca-dp-perf-value">{{ t.completionNote }}</span>
                          </div>
                          <div class="ca-dp-perf-row" *ngIf="t.comment">
                            <span class="ca-dp-perf-label">Comment</span>
                            <span class="ca-dp-perf-value">{{ t.comment }}</span>
                          </div>
                        </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- ── Details section ── -->
                <div class="ca-dp-section ca-dp-details-section">
                  <div class="ca-dp-section-title">Details</div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Order ID</span>
                    <span class="ca-dp-detail-value"><a class="ca-dp-source-link">{{ selectedOrder.id }}</a></span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Responsible clinician:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedOrderDetail.responsibleValue }}</span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Executing unit:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedOrder.unit }}</span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info" *ngIf="selectedOrderDetail.speciality">
                    <span class="ca-dp-detail-label">Speciality:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedOrderDetail.speciality }}</span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Assigned by:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedOrderDetail.createdBy }}</span>
                  </div>
                </div>

              </div><!-- /.ca-dp-body -->
            </div><!-- /.ca-detail-panel -->
          </div><!-- /.ca-orders-area -->

          <!-- Tasks table -->
          <!-- ===== TASKS VIEW ===== -->
          <div class="ca-orders-area" *ngIf="activeTab === 'tasks'">
            <div class="ca-table-scroll">
            <table class="table ca-striped-table mb-0" style="table-layout:auto">
              <thead>
                <tr>
                  <th scope="col" class="ca-th-sort"><span>Due time</span></th>
                  <th scope="col">Patient</th>
                  <th scope="col">Task</th>
                  <th scope="col">Status</th>
                  <th scope="col">Executing unit</th>
                  <th scope="col">Responsible clinician</th>
                  <th scope="col">Assigned by</th>
                </tr>
              </thead>
              <tbody>
                <ng-container *ngFor="let t of displayTaskRows; let i = index">
                <tr [class.ca-row-critical]="t.severity === 'critical'"
                    [class.ca-row-critical-last]="t.severity === 'critical' && !displayTaskRows[i+1]?.severity"
                    [class.ca-row-alt]="i % 2 === 1"
                    [class.ca-row-selected]="selectedTaskRow === t"
                    style="cursor:pointer"
                    (click)="openTaskDetail(t)">
                  <td>
                    {{ t.assigned }}
                    <span *ngIf="isTaskOverdue(t)" class="ca-overdue-dot-wrap"><span class="ca-overdue-dot"></span><span class="ca-overdue-tip">{{ taskOverdueLabel(t) }}</span></span>
                  </td>
                  <td class="ca-td-patient">
                    <div class="ca-patient-name">{{ t.patient }}</div>
                    <div class="ca-patient-pid">{{ t.pid }}</div>
                  </td>
                  <td class="ca-td-order-name">
                    <div class="ca-order-name-primary">{{ t.task }}</div>
                    <div class="ca-order-name-secondary">{{ t.sourceLabel }}</div>
                  </td>
                  <td class="ca-td-status">
                    <button type="button" class="ca-status-pill" (click)="openStatusMenu($event, 'task', t)">
                      <span class="ca-status-icon" [innerHTML]="statusIcon(t.status)"></span>
                      {{ statusLabel(t.status) }}
                      <svg class="ca-status-pill-caret" width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
                    </button>
                  </td>
                  <td>
                    <select class="form-select form-select-sm ca-unit-select">
                      <option>{{ t.unit }}</option>
                    </select>
                  </td>
                  <td>{{ t.nurse }}</td>
                  <td>{{ t.assignedBy }}</td>
                </tr>
                </ng-container>
              </tbody>
            </table>
            </div><!-- /.ca-table-scroll -->

            <!-- ===== TASK DETAIL PANEL ===== -->
            <ng-container *ngIf="selectedTaskRow" [ngTemplateOutlet]="taskDetailPanelTpl"></ng-container>
          </div><!-- /.ca-orders-area (tasks) -->

          <ng-template #taskDetailPanelTpl>
          <div class="ca-detail-panel" *ngIf="selectedTaskRow">
              <!-- Header -->
              <div class="ca-dp-header">
                <span class="ca-dp-panel-label">Task</span>
                <button type="button" class="ca-dp-close" aria-label="Close" (click)="closeTaskDetail()">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M14 4L4 14M4 4l10 10" stroke="#282C2F" stroke-width="1.5" stroke-linecap="round"/></svg>
                </button>
              </div>

              <!-- Task name + source + Actions button -->
              <div class="ca-dp-subtitle-row">
                <span class="ca-dp-order-name">{{ selectedTaskRow.task }}</span>
                <span class="ca-dp-order-type">&nbsp;· {{ selectedTaskRow.sourceLabel }}</span>
                <div class="ca-dp-actions-wrap">
                  <button type="button" class="ca-dp-actions-btn">
                    Actions
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 10l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </button>
                </div>
              </div>

              <!-- Date / responsible meta -->
              <div class="ca-dp-meta">
                <span class="ca-dp-meta-text">{{ selectedTaskRow.assigned }}&nbsp;&nbsp;&nbsp;{{ selectedTaskRow.nurse }}</span>
              </div>

              <!-- Severity badge -->
              <div class="ca-dp-severity-badge" *ngIf="selectedTaskRow.severity === 'critical'">
                Critical
              </div>

              <!-- Patient + Source + Description + Schedule + Billing info card -->
              <div class="ca-dp-info-card">
                <div class="ca-dp-info-row">
                  <span class="ca-dp-info-label">Patient</span>
                  <span class="ca-dp-info-value">{{ selectedTaskRow.pid }} {{ selectedTaskRow.patient }}</span>
                </div>
                <div class="ca-dp-info-row">
                  <span class="ca-dp-info-label">Source order</span>
                  <span class="ca-dp-info-value">
                    <a href="#" class="ca-dp-source-link" (click)="$event.preventDefault()">{{ selectedTaskRow.sourceLabel }}</a>
                  </span>
                </div>
                <div class="ca-dp-info-row ca-dp-info-row--clinical" *ngIf="selectedTaskRow.description">
                  <span class="ca-dp-info-label">Description</span>
                  <span class="ca-dp-info-value ca-dp-info-value--muted">{{ selectedTaskRow.description }}</span>
                </div>
                <div class="ca-dp-info-row" *ngIf="selectedTaskRow.execution">
                  <span class="ca-dp-info-label">Schedule</span>
                  <span class="ca-dp-info-value">{{ selectedTaskRow.execution }}</span>
                </div>
                <div class="ca-dp-info-row" *ngIf="selectedTaskRow.billingCode">
                  <span class="ca-dp-info-label">Billing code</span>
                  <span class="ca-dp-info-value">{{ selectedTaskRow.billingCode }}<ng-container *ngIf="selectedTaskRow.billingDuration"> &middot; {{ selectedTaskRow.billingDuration }} min</ng-container></span>
                </div>
              </div>

              <!-- Scrollable body -->
              <div class="ca-dp-body">

                <!-- ── Upcoming occurrences section ── -->
                <div class="ca-dp-section">
                  <div class="ca-dp-section-title">
                    Upcoming occurrences
                    <button type="button" class="ca-dp-add-task-btn ms-auto" aria-label="Add occurrence">
                      <span class="icon icon-add icon-size-3"></span>
                    </button>
                  </div>
                  <div class="ca-dp-tasks-hint" *ngIf="upcomingOccurrences(selectedTaskRow).length === 0">
                    No upcoming occurrences.
                  </div>

                  <div ngbAccordion [closeOthers]="true" class="ca-dp-task-accordion accordion-bordered">
                    <div ngbAccordionItem [destroyOnHide]="false"
                         *ngFor="let occ of upcomingOccurrences(selectedTaskRow); let oi = index">

                      <h2 ngbAccordionHeader class="ca-dp-acc-header">
                        <button ngbAccordionButton class="ca-dp-acc-btn">
                          <span class="ca-dp-task-status-icon ca-status-icon" [innerHTML]="statusIcon(occ.status)"></span>
                          <span class="ca-dp-task-name">{{ selectedTaskRow.task }}</span>
                          <span class="ca-dp-task-sched">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.75" stroke="#64676a" stroke-width="1.5"/><path d="M12 7.5v4.5l3 3" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                            <span class="ca-dp-task-next">{{ (occ.scheduledAt || '').split(' ')[1] || occ.scheduledAt }}</span>
                          </span>
                          <span class="ca-dp-task-freq-label">{{ (occ.scheduledAt || '').split(' ')[0] }}</span>
                        </button>
                      </h2>

                      <div ngbAccordionCollapse>
                        <div ngbAccordionBody>
                          <ng-template>
                            <div class="ca-dp-task-detail">
                              <!-- Status row -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Status:</span>
                                <div class="ca-dp-detail-value">
                                  <select class="ca-dp-select" [value]="occ.status"
                                          (change)="onOccStatusSelectChange($event, occ, oi)">
                                    <option value="new">New</option>
                                    <option value="completed">Completed</option>
                                    <option value="not-performed">Not performed</option>
                                    <option value="deferred">Deferred</option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                </div>
                              </div>

                              <!-- Reason (always read-only — captured via modal before status is applied) -->
                              <ng-container *ngIf="occ.status === 'cancelled' || occ.status === 'deferred' || occ.status === 'not-performed'">
                                <div class="ca-dp-detail-row">
                                  <span class="ca-dp-detail-label">
                                    {{ occ.status === 'not-performed' ? 'Reason not performed' : occ.status === 'deferred' ? 'Reason for deferral' : 'Reason for cancellation' }}:
                                  </span>
                                  <span class="ca-dp-detail-value ca-dp-detail-text">{{ occ.comment || '—' }}</span>
                                </div>
                              </ng-container>

                              <!-- Completed occurrence: show saved measurement + note (read-only) -->
                              <ng-container *ngIf="occ.status === 'completed'">
                                <div class="ca-dp-detail-row" *ngIf="occ.performedAt">
                                  <span class="ca-dp-detail-label">Time performed:</span>
                                  <span class="ca-dp-detail-value ca-dp-detail-text">{{ occ.performedAt }}</span>
                                </div>
                                <div class="ca-dp-detail-row" *ngIf="occ.measurement">
                                  <span class="ca-dp-detail-label">Measurement:</span>
                                  <span class="ca-dp-detail-value ca-dp-detail-text">{{ occ.measurement }}</span>
                                </div>
                                <div class="ca-dp-detail-row" *ngIf="occ.completionNote">
                                  <span class="ca-dp-detail-label">Completion note:</span>
                                  <span class="ca-dp-detail-value ca-dp-detail-text">{{ occ.completionNote }}</span>
                                </div>
                              </ng-container>

                              <!-- Responsible clinician -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Responsible clinician</span>
                                <div class="ca-dp-detail-value">
                                  <input type="text" class="ca-dp-text-input"
                                         [value]="occ.executor || selectedTaskRow.nurse || ''"
                                         placeholder="—" readonly />
                                </div>
                              </div>

                              <!-- Time spent -->
                              <div class="ca-dp-detail-row">
                                <span class="ca-dp-detail-label">Time spent:</span>
                                <div class="ca-dp-detail-value ca-dp-time-wrap">
                                  <input type="number" min="0" max="999" class="ca-dp-time-input"
                                         placeholder="—" [(ngModel)]="occ.timeSpent" />
                                  <span class="ca-dp-time-unit">min</span>
                                </div>
                              </div>
                            </div>
                          </ng-template>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                <!-- ── Performed occurrences section (= Performed tasks) ── -->
                <div class="ca-dp-section ca-dp-performed-section"
                     *ngIf="performedOccurrences(selectedTaskRow).length > 0">
                  <button type="button" class="ca-dp-collapsible-header"
                          (click)="taskPerfOccCollapsed = !taskPerfOccCollapsed"
                          [attr.aria-expanded]="!taskPerfOccCollapsed">
                    <span>Performed occurrences</span>
                    <span class="ca-dp-collapsible-count">{{ performedOccurrences(selectedTaskRow).length }}</span>
                    <span class="ca-dp-collapsible-chevron"
                          [class.ca-dp-collapsible-chevron--open]="!taskPerfOccCollapsed">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </span>
                  </button>
                  <div class="ca-dp-task-accordion accordion-bordered" *ngIf="!taskPerfOccCollapsed">
                    <div class="accordion-item"
                         *ngFor="let occ of performedOccurrences(selectedTaskRow); let pi = index">
                      <h2 class="accordion-header" style="margin:0;padding:0">
                        <button type="button"
                                class="ca-dp-acc-btn ca-dp-perf-btn accordion-button"
                                [class.collapsed]="taskExpandedPerfOccIdx !== pi"
                                (click)="taskExpandedPerfOccIdx = taskExpandedPerfOccIdx === pi ? null : pi">
                          <span class="ca-status-icon" style="width:20px;height:20px;flex-shrink:0" [innerHTML]="statusIcon(occ.status)"></span>
                          <span class="ca-dp-task-name" style="flex:1;min-width:0">{{ selectedTaskRow.task }}</span>
                          <span class="ca-dp-perf-date" *ngIf="occ.scheduledAt">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.75" stroke="#64676a" stroke-width="1.5"/><path d="M12 7.5v4.5l3 3" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                            <span class="ca-dp-perf-date-val">{{ (occ.scheduledAt || '').split(' ')[0] }}</span>
                            <span class="ca-dp-perf-time-val">{{ (occ.scheduledAt || '').split(' ')[1] }}</span>
                          </span>
                          <span class="ca-dp-perf-chevron" [class.ca-dp-perf-chevron--open]="taskExpandedPerfOccIdx === pi">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                          </span>
                        </button>
                      </h2>
                      <div class="accordion-collapse collapse" [class.show]="taskExpandedPerfOccIdx === pi">
                        <div class="accordion-body">
                          <div class="ca-dp-perf-body">
                            <div class="ca-dp-perf-row" *ngIf="occ.performedAt">
                              <span class="ca-dp-perf-label">Time performed</span>
                              <span class="ca-dp-perf-value">{{ occ.performedAt }}</span>
                            </div>
                            <div class="ca-dp-perf-row" *ngIf="occ.measurement">
                              <span class="ca-dp-perf-label">Measurement</span>
                              <span class="ca-dp-perf-value">{{ occ.measurement }}</span>
                            </div>
                            <div class="ca-dp-perf-row" *ngIf="occ.completionNote">
                              <span class="ca-dp-perf-label">Completion note</span>
                              <span class="ca-dp-perf-value">{{ occ.completionNote }}</span>
                            </div>
                            <div class="ca-dp-perf-row">
                              <span class="ca-dp-perf-label">Performed by</span>
                              <span class="ca-dp-perf-value">{{ occ.executor || selectedTaskRow.nurse }}</span>
                            </div>
                            <div class="ca-dp-perf-row">
                              <span class="ca-dp-perf-label">Executing unit:</span>
                              <span class="ca-dp-perf-value">{{ selectedTaskRow.unit }}</span>
                            </div>
                            <div class="ca-dp-perf-row">
                              <span class="ca-dp-perf-label">Billing</span>
                              <span class="ca-dp-perf-value">
                                <ng-container *ngIf="selectedTaskRow.billingCode">{{ selectedTaskRow.billingCode }}<ng-container *ngIf="selectedTaskRow.billingDuration"> · {{ selectedTaskRow.billingDuration }} min</ng-container></ng-container>
                                <ng-container *ngIf="!selectedTaskRow.billingCode">—</ng-container>
                              </span>
                            </div>
                            <div class="ca-dp-perf-row">
                              <span class="ca-dp-perf-label">Time spent</span>
                              <span class="ca-dp-perf-value">{{ occ.timeSpent ? occ.timeSpent + ' min' : '—' }}</span>
                            </div>
                            <div class="ca-dp-perf-row" *ngIf="occ.comment">
                              <span class="ca-dp-perf-label">Comment</span>
                              <span class="ca-dp-perf-value">{{ occ.comment }}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- ── Details section ── -->
                <div class="ca-dp-section ca-dp-details-section">
                  <div class="ca-dp-section-title">Details</div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Task ID</span>
                    <span class="ca-dp-detail-value"><a href="#" class="ca-dp-source-link" (click)="$event.preventDefault()">{{ selectedTaskRow.sourceLabel }}</a></span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Responsible clinician:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedTaskRow.nurse }}</span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Executing unit:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedTaskRow.unit }}</span>
                  </div>
                  <div class="ca-dp-detail-row ca-dp-detail-row--info">
                    <span class="ca-dp-detail-label">Assigned by:</span>
                    <span class="ca-dp-detail-value ca-dp-detail-text">{{ selectedTaskRow.assignedBy }}</span>
                  </div>
                </div>

              </div><!-- /.ca-dp-body -->
          </div><!-- /.ca-detail-panel -->
          </ng-template>

          <!-- ===== SCHEDULE VIEW ===== -->
          <div class="ca-schedule-area" *ngIf="activeTab === 'schedule'">
          <div class="ca-schedule">

            <!-- Timeline grid v2 — Figma DS 197:260648 -->
            <div class="ca-sched-v2-wrap">

              <!-- Sticky time-header row -->
              <div class="ca-sched-v2-hdr">
                <div class="ca-sched-v2-lc"></div>
                <div class="ca-sched-v2-hdr-strip">
                  <ng-container *ngFor="let h of schedHours; let i = index">
                    <span *ngIf="h % 2 === 0" class="ca-sched-v2-tc-label"
                          [style.left.px]="i * 60">{{ formatHour(h) }}</span>
                  </ng-container>
                </div>
                <div class="ca-sched-v2-more-hdr"></div>
              </div>

              <!-- Scrollable body -->
              <div class="ca-sched-v2-body-wrap">
                <div class="ca-sched-v2-inner-wrap" [style.--now-col]="nowLinePx24()">
                <div class="ca-sched-v2-nowline" *ngIf="isSchedToday()"></div>

                <ng-container *ngFor="let patient of displayVisibleSchedPatients">

                  <!-- Patient header row (no grid on the timeline band) -->
                  <div class="ca-sched-v2-patient-hdr-row">
                    <div class="ca-sched-v2-lc ca-sched-v2-patient-name-cell">
                      {{ patient.name }}
                    </div>
                    <div class="ca-sched-v2-patient-hdr-fill"></div>
                    <div class="ca-sched-v2-more-cell">
                      <button type="button" class="ca-sched-v2-more-btn" aria-label="More" title="Drag">&#8942;&#8942;</button>
                    </div>
                  </div>

                  <!-- Task sub-rows -->
                  <div class="ca-sched-v2-task-row" *ngFor="let grp of getSchedTaskGroupRows(patient.pid); let i = index"
                       [class.ca-sched-v2-row-alt]="i % 2 === 1"
                       [class.ca-sched-v2-task-row--critical]="patient.severity === 'critical'">
                    <div class="ca-sched-v2-lc ca-sched-v2-task-name-cell ca-sched-v2-task-name-cell--clickable" (click)="openTaskDetailByName(patient.pid, grp.taskName)">
                      <span class="ca-sched-task-name-text">{{ grp.taskName }}</span>
                      <span *ngIf="hasOverdueOccurrence(grp.occurrences)" class="ca-overdue-dot" title="Overdue"></span>
                    </div>
                    <div class="ca-sched-v2-tc ca-sched-v2-occ-cell" *ngFor="let h of schedHours">
                      <ng-container *ngFor="let occ of grp.occurrences">
                        <button *ngIf="occ.hour === h"
                                type="button" class="ca-sched-v2-occ-btn"
                                (click)="openStatusMenu($event, 'sched', occ)"
                                [title]="occ.task + ' \u2014 ' + formatTime(occ.hour, occ.minute) + ' \u2014 ' + schedStatusLabel(occ.status)">
                          <span class="ca-sched-v2-occ-icon" [innerHTML]="statusIcon(isSchedOccOverdue(occ) ? 'overdue' : occ.status)"></span>
                          <span class="ca-sched-v2-occ-lbl" *ngIf="occ.label">{{ occ.label }}</span>
                        </button>
                      </ng-container>
                    </div>
                    <div class="ca-sched-v2-more-cell"></div>
                  </div>

                  <!-- If-needed (PRN) task rows -->
                  <div class="ca-sched-v2-task-row ca-sched-if-needed-task-row"
                       *ngFor="let t of getPatientIfNeededTasks(patient.pid)">
                    <div class="ca-sched-v2-lc ca-sched-v2-task-name-cell ca-sched-v2-task-name-cell--clickable" (click)="openTaskDetailByName(patient.pid, t.task)"><span class="ca-sched-task-name-text">{{ t.task }}</span></div>
                    <div class="ca-sched-v2-notes-text ca-sched-if-needed-band">
                      <span class="ca-sched-if-needed-chip ca-sched-if-needed-chip--clickable" (click)="openIfNeededRecord(t)">if needed</span>
                      <span *ngFor="let p of t.performances"
                            class="ca-sched-v2-occ-btn ca-sched-if-needed-perf-icon"
                            [style.left.px]="ifNeededIconLeft(p.hour, p.minute)"
                            [title]="t.task + ' \u2014 ' + formatTime(p.hour, p.minute) + ' \u2014 Completed'">
                        <span class="ca-sched-v2-occ-icon" [innerHTML]="statusIcon('completed')"></span>
                      </span>
                    </div>
                    <div class="ca-sched-v2-more-cell"></div>
                  </div>

                </ng-container>
                </div><!-- /.ca-sched-v2-inner-wrap -->
              </div><!-- /.ca-sched-v2-body-wrap -->
            </div><!-- /.ca-sched-v2-wrap -->

            <!-- Task execution panel -->
            <div class="ca-exec-overlay" *ngIf="activeSchedTask" (click)="closeExecPanel()">
              <div class="ca-exec-panel" (click)="$event.stopPropagation()">
                <button class="ca-exec-close" (click)="closeExecPanel()" aria-label="Close">×</button>
                <div class="ca-exec-patient-banner">
                  <strong>{{ activeSchedTask!.patient }}</strong>
                  <span class="ca-exec-pid ms-2">{{ activeSchedTask!.pid }}</span>
                  <span *ngIf="activeSchedTask!.severity === 'critical'" spineStatusBadge type="critical">Critical</span>
                </div>
                <div class="ca-exec-task-name">{{ activeSchedTask!.task }}</div>
                <div class="ca-exec-meta">{{ activeSchedTask!.source }} &middot; {{ formatTime(activeSchedTask!.hour, activeSchedTask!.minute) }}</div>
                <div class="ca-exec-status-current">
                  Status:
                  <span spineBadge [color]="schedStatusBadgeColor(activeSchedTask!.status)">
                    {{ schedStatusLabel(activeSchedTask!.status) }}
                  </span>
                </div>
                <hr class="my-2"/>
                <!-- Measurement inputs for applicable tasks (one field per parameter) -->
                <ng-container *ngIf="taskMeasurementConfig(activeSchedTask!.task) as mc">
                  <div *ngFor="let f of mc.fields" class="ca-exec-field-row">
                    <label class="ca-exec-field-label">{{ f.label }}<ng-container *ngIf="f.unit"> ({{ f.unit }})</ng-container></label>
                    <input type="text" class="form-control form-control-sm mt-1"
                           [placeholder]="f.placeholder"
                           [(ngModel)]="schedCompletionMeasurement" />
                  </div>
                </ng-container>
                <!-- Completion note -->
                <div class="ca-exec-field-row">
                  <label class="ca-exec-field-label">Note</label>
                  <input type="text" class="form-control form-control-sm mt-1"
                         placeholder="Add note (optional)"
                         [(ngModel)]="schedCompletionNote" />
                </div>
                <div class="ca-exec-actions">
                  <button type="button" class="btn btn-primary btn-sm" (click)="markSchedTask('completed')">&#10003; Mark as performed</button>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="markSchedTask('not-performed')">&#10007; Not performed</button>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="closeExecPanel()">Cancel</button>
                </div>
              </div>
            </div>

          </div><!-- /.ca-schedule -->
          <ng-container *ngIf="selectedTaskRow" [ngTemplateOutlet]="taskDetailPanelTpl"></ng-container>
          </div><!-- /.ca-schedule-area -->
          <!-- ===== END SCHEDULE VIEW ===== -->

    <!-- Status change dropdown (position:fixed) -->
    <div class="ca-status-dd-backdrop" *ngIf="statusMenu" (click)="closeStatusMenu()"></div>
    <div class="ca-status-dd" *ngIf="statusMenu"
         [style.top.px]="statusMenu.top" [style.left.px]="statusMenu.left">
      <!-- Current status chip (Figma design pattern) -->
      <div class="ca-status-dd-current">
        <span class="ca-status-dd-chip">
          <span class="ca-status-icon" [innerHTML]="statusIcon(statusMenu.row.status)"></span>
          {{ statusMenu.type === 'sched' ? schedStatusLabel(statusMenu.row.status) : statusLabel(statusMenu.row.status) }}
          <button type="button" class="ca-status-dd-chip-x" (click)="closeStatusMenu()" aria-label="Close">&times;</button>
        </span>
      </div>
      <ng-container *ngIf="statusMenu.type === 'task'">
        <button *ngFor="let s of taskStatuses" class="ca-status-dd-item"
                [class.ca-status-dd-item--active]="statusMenu.row.status === s"
                (click)="selectStatus(s)">
          <span class="ca-status-icon" [innerHTML]="statusIcon(s)"></span>
          {{ statusLabel(s) }}
        </button>
      </ng-container>
      <ng-container *ngIf="statusMenu.type === 'sched'">
        <div class="ca-status-dd-header">{{ statusMenu.row.task }}</div>
        <button *ngFor="let s of schedStatuses" class="ca-status-dd-item"
                [class.ca-status-dd-item--active]="statusMenu.row.status === s"
                (click)="selectStatus(s)">
          <span class="ca-status-icon" [innerHTML]="statusIcon(s)"></span>
          {{ schedStatusLabel(s) }}
        </button>
      </ng-container>
    </div>

    <!-- ── Completion modal — order detail task (NgbModal template ref) ── -->
    <ng-template #orderCompletionTpl>
      <div class="modal-header">
        <h5 class="modal-title">Complete: {{ orderCompletionModal?.task?.name }}</h5>
        <button type="button" class="btn btn-icon ms-auto" aria-label="Close" (click)="cancelOrderCompletionModal()">
          <span class="icon icon-cancel-large icon-size-2"></span>
        </button>
      </div>
      <div class="modal-body">
        <!-- Time picker -->
        <div class="row g-2 align-items-center mb-3">
          <div class="col-auto">
            <label class="col-form-label fw-semibold">Time performed</label>
          </div>
          <div class="col-auto">
            <input type="time" class="form-control form-control-sm"
                   [(ngModel)]="orderCompletionModal!.performedAt" />
          </div>
        </div>
        <!-- Measurement fields (one per sub-value, 2-up grid for multi-field tasks) -->
        <ng-container *ngIf="orderCompletionModal?.mc">
          <div class="row g-2 mb-3">
            <div *ngFor="let f of orderCompletionModal!.mc!.fields"
                 [class]="orderCompletionModal!.mc!.fields.length > 1 ? 'col-6' : 'col-12'">
              <label class="form-label mb-1 fw-semibold">
                {{ f.label }}<span *ngIf="f.unit" class="text-muted fw-normal">&thinsp;{{ f.unit }}</span>
              </label>
              <input type="text" class="form-control form-control-sm"
                     [placeholder]="f.placeholder"
                     [(ngModel)]="orderCompletionModal!.fieldValues[f.key]" />
            </div>
          </div>
        </ng-container>
        <!-- Note -->
        <label class="form-label">Note <span class="text-muted fw-normal">(optional)</span></label>
        <textarea class="form-control" rows="2"
                  [(ngModel)]="orderCompletionModal!.note"
                  placeholder="Add a note..."></textarea>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="cancelOrderCompletionModal()">Cancel</button>
        <button type="button" class="btn btn-success" (click)="confirmOrderTaskCompletion()">Confirm completion</button>
      </div>
    </ng-template>

    <!-- ── Completion modal — task panel occurrence (NgbModal template ref) ── -->
    <ng-template #occCompletionTpl>      <div class="modal-header">
        <h5 class="modal-title">Complete: {{ occCompletionModal?.occ?.scheduledAt }}</h5>
        <button type="button" class="btn btn-icon ms-auto" aria-label="Close" (click)="cancelOccCompletionModal()">
          <span class="icon icon-cancel-large icon-size-2"></span>
        </button>
      </div>
      <div class="modal-body">
        <!-- Time picker -->
        <div class="row g-2 align-items-center mb-3">
          <div class="col-auto">
            <label class="col-form-label fw-semibold">Time performed</label>
          </div>
          <div class="col-auto">
            <input type="time" class="form-control form-control-sm"
                   [(ngModel)]="occCompletionModal!.performedAt" />
          </div>
        </div>
        <!-- Measurement fields -->
        <ng-container *ngIf="occCompletionModal?.mc">
          <div class="row g-2 mb-3">
            <div *ngFor="let f of occCompletionModal!.mc!.fields"
                 [class]="occCompletionModal!.mc!.fields.length > 1 ? 'col-6' : 'col-12'">
              <label class="form-label mb-1 fw-semibold">
                {{ f.label }}<span *ngIf="f.unit" class="text-muted fw-normal">&thinsp;{{ f.unit }}</span>
              </label>
              <input type="text" class="form-control form-control-sm"
                     [placeholder]="f.placeholder"
                     [(ngModel)]="occCompletionModal!.fieldValues[f.key]" />
            </div>
          </div>
        </ng-container>
        <!-- Note -->
        <label class="form-label">Note <span class="text-muted fw-normal">(optional)</span></label>
        <textarea class="form-control" rows="2"
                  [(ngModel)]="occCompletionModal!.note"
                  placeholder="Add a note..."></textarea>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="cancelOccCompletionModal()">Cancel</button>
        <button type="button" class="btn btn-success" (click)="confirmOccCompletion()">Confirm completion</button>
      </div>
    </ng-template>

    <!-- ── Completion modal — Tasks tab row (NgbModal template ref) ── -->
    <ng-template #taskRowCompletionTpl>
      <div class="modal-header">
        <h5 class="modal-title">Complete: {{ taskRowCompletionModal?.row?.task }}</h5>
        <button type="button" class="btn btn-icon ms-auto" aria-label="Close" (click)="cancelTaskRowCompletionModal()">
          <span class="icon icon-cancel-large icon-size-2"></span>
        </button>
      </div>
      <div class="modal-body">
        <!-- Time picker -->
        <div class="row g-2 align-items-center mb-3">
          <div class="col-auto">
            <label class="col-form-label fw-semibold">Time performed</label>
          </div>
          <div class="col-auto">
            <input type="time" class="form-control form-control-sm"
                   [(ngModel)]="taskRowCompletionModal!.performedAt" />
          </div>
        </div>
        <!-- Measurement fields -->
        <ng-container *ngIf="taskRowCompletionModal?.mc">
          <div class="row g-2 mb-3">
            <div *ngFor="let f of taskRowCompletionModal!.mc!.fields"
                 [class]="taskRowCompletionModal!.mc!.fields.length > 1 ? 'col-6' : 'col-12'">
              <label class="form-label mb-1 fw-semibold">
                {{ f.label }}<span *ngIf="f.unit" class="text-muted fw-normal">&thinsp;{{ f.unit }}</span>
              </label>
              <input type="text" class="form-control form-control-sm"
                     [placeholder]="f.placeholder"
                     [(ngModel)]="taskRowCompletionModal!.fieldValues[f.key]" />
            </div>
          </div>
        </ng-container>
        <!-- Note -->
        <label class="form-label">Note <span class="text-muted fw-normal">(optional)</span></label>
        <textarea class="form-control" rows="2"
                  [(ngModel)]="taskRowCompletionModal!.note"
                  placeholder="Add a note..."></textarea>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="cancelTaskRowCompletionModal()">Cancel</button>
        <button type="button" class="btn btn-success" (click)="confirmTaskRowCompletion()">Confirm completion</button>
      </div>
    </ng-template>

    <!-- ── Completion modal — Schedule view task (NgbModal template ref) ── -->
    <ng-template #schedCompletionTpl>
      <div class="modal-header">
        <h5 class="modal-title">Complete: {{ schedCompletionModal?.task?.task }}</h5>
        <button type="button" class="btn btn-icon ms-auto" aria-label="Close" (click)="cancelSchedCompletionModal()">
          <span class="icon icon-cancel-large icon-size-2"></span>
        </button>
      </div>
      <div class="modal-body">
        <!-- Time picker -->
        <div class="row g-2 align-items-center mb-3">
          <div class="col-auto">
            <label class="col-form-label fw-semibold">Time performed</label>
          </div>
          <div class="col-auto">
            <input type="time" class="form-control form-control-sm"
                   [(ngModel)]="schedCompletionModal!.performedAt" />
          </div>
        </div>
        <!-- Measurement fields -->
        <ng-container *ngIf="schedCompletionModal?.mc">
          <div class="row g-2 mb-3">
            <div *ngFor="let f of schedCompletionModal!.mc!.fields"
                 [class]="schedCompletionModal!.mc!.fields.length > 1 ? 'col-6' : 'col-12'">
              <label class="form-label mb-1 fw-semibold">
                {{ f.label }}<span *ngIf="f.unit" class="text-muted fw-normal">&thinsp;{{ f.unit }}</span>
              </label>
              <input type="text" class="form-control form-control-sm"
                     [placeholder]="f.placeholder"
                     [(ngModel)]="schedCompletionModal!.fieldValues[f.key]" />
            </div>
          </div>
        </ng-container>
        <!-- Note -->
        <label class="form-label">Note <span class="text-muted fw-normal">(optional)</span></label>
        <textarea class="form-control" rows="2"
                  [(ngModel)]="schedCompletionModal!.note"
                  placeholder="Add a note..."></textarea>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="cancelSchedCompletionModal()">Cancel</button>
        <button type="button" class="btn btn-success" (click)="confirmSchedCompletion()">Confirm completion</button>
      </div>
    </ng-template>

    <!-- ── Reason modal — shared for not-performed / deferred / cancelled ── -->
    <ng-template #reasonTpl>
      <div class="modal-header">
        <h5 class="modal-title">{{ reasonState?.title }}</h5>
        <button type="button" class="btn btn-icon ms-auto" aria-label="Close" (click)="cancelReasonModal()">
          <span class="icon icon-cancel-large icon-size-2"></span>
        </button>
      </div>
      <div class="modal-body">
        <label class="form-label fw-semibold">Reason <span class="text-danger">*</span></label>
        <textarea class="form-control mt-1" rows="3"
                  [placeholder]="reasonState?.placeholder ?? ''"
                  [(ngModel)]="reasonState!.reason"
                  cdkFocusInitial></textarea>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="cancelReasonModal()">Cancel</button>
        <button type="button" class="btn btn-success"
                [disabled]="!reasonState?.reason?.trim()"
                (click)="confirmReason()">Confirm</button>
      </div>
    </ng-template>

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
      display: flex; gap: 2px; align-items: center;
      flex-shrink: 0;
      min-height: 36px; overflow: visible;
    }
    .ca-tabs-row--schedule { border-bottom: none; }

    /* ── Overdue tasks banner ──────────────────────────────────────────── */
    .ca-overdue-alert {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; padding: 8px 12px; flex-shrink: 0;
      margin: 8px 16px 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    /* vertically center the dismiss button and draw correct × icon */
    .ca-overdue-close {
      margin-left: auto; flex-shrink: 0;
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px;
      background: none; border: none; padding: 0; cursor: pointer;
      color: inherit; opacity: 0.6; border-radius: 3px;
    }
    .ca-overdue-close:hover { opacity: 1; background: rgba(0,0,0,0.08); }
    .ca-overdue-link {
      background: none; border: none; padding: 0;
      color: inherit; text-decoration: underline; cursor: pointer;
      font-size: inherit; font-family: inherit;
    }
    .ca-overdue-link:hover { opacity: 0.75; }
    /* Overdue inline indicators */
    .ca-overdue-dot-wrap {
      position: relative;
      display: inline-flex; align-items: center;
      vertical-align: middle; margin-left: 5px;
    }
    .ca-overdue-dot {
      display: inline-block;
      width: 8px; height: 8px; min-width: 8px; min-height: 8px;
      border-radius: 50%;
      background: #d82f33;
      flex-shrink: 0; cursor: default;
      line-height: 1; vertical-align: middle;
      box-sizing: content-box; padding: 0; border: none;
    }
    .ca-overdue-tip {
      display: none;
      position: fixed;
      background: #282c2f; color: #fff;
      font-size: 11px; font-weight: 500; white-space: nowrap;
      padding: 4px 8px; border-radius: 5px;
      pointer-events: none; z-index: 99999;
      box-shadow: 0 2px 6px rgba(0,0,0,0.18);
      transform: translateX(-50%) translateY(-100%) translateY(-8px);
    }
    .ca-overdue-tip::after {
      content: '';
      position: absolute;
      top: 100%; left: 50%; transform: translateX(-50%);
      border: 4px solid transparent;
      border-top-color: #282c2f;
    }
    .ca-overdue-dot-wrap:hover .ca-overdue-tip { display: block; }
    /* Due time column — active-filter header tint */
    .ca-th-filter-active { background: #e8f0fe !important; color: #0052a3; }
    /* ─────────────────────────────────────────────────────────────────── */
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
    /* ---- Filter dropdown panel ---- */
    .ca-filter-wrap { position: relative; flex-shrink: 0; }
    .ca-filter-panel {
      position: absolute; top: calc(100% + 4px); left: 0; z-index: 300;
      background: #fff; border: 1px solid #cbcccd; border-radius: 8px;
      box-shadow: 0 4px 16px rgba(48,52,55,0.14); padding: 4px 0; min-width: 200px;
    }
    .ca-fp-item {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 14px; font-size: 14px; color: #282c2f;
      cursor: pointer; user-select: none;
    }
    .ca-fp-item:hover { background: #f6f6f7; }
    .ca-fp-item--expandable { justify-content: space-between; }
    .ca-fp-sub-item {
      display: flex; align-items: center; gap: 10px;
      padding: 7px 14px 7px 30px; font-size: 14px; color: #282c2f;
      cursor: pointer; user-select: none;
    }
    .ca-fp-sub-item:hover { background: #f6f6f7; }
    .ca-fp-check { accent-color: #0066cc; flex-shrink: 0; cursor: pointer; }

    .ca-search-wrap { position: relative; max-width: 280px; min-width: 120px; flex-shrink: 0; }
    .ca-search { width: 100%; height: 32px !important; font-size: 16px !important; border-radius: 8px !important; padding-right: 28px !important; }
    .ca-search-clear {
      position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
      background: none; border: none; padding: 0; line-height: 1;
      font-size: 16px; color: #86888b; cursor: pointer;
    }
    .ca-search-clear:hover { color: #282c2f; }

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
    .ca-table-scroll { flex: 1; overflow-y: auto; overflow-x: auto; }

    /* Critical row — left accent bar */
    .ca-row-critical td:first-child { border-left: 4px solid #d82f33; }
    .ca-sched-v2-task-row--critical .ca-sched-v2-task-name-cell { border-left: 4px solid #d82f33; }

    /* Bottom border on last critical row — Figma dark-border separator */
    .ca-row-critical-last { border-bottom: 2px solid #86888b !important; }
    /* Alternating row background — must override Bootstrap via the CSS variable it uses for td cells */
    .ca-row-alt { --bs-table-bg: #f6f6f7; background-color: #f6f6f7; }
    .ca-row-alt > td, .ca-row-alt > th { background-color: #f6f6f7 !important; }

    /* Sort header */
    .ca-th-sort { cursor: pointer; user-select: none; white-space: nowrap; }
    .ca-th-sort:hover { background: #e4e5e6 !important; }
    .ca-sort-icons { display: inline-flex; flex-direction: column; gap: 1px; margin-left: 6px; vertical-align: middle; color: #a9aaac; }
    .ca-sort-icons--hover { opacity: 0; transition: opacity 120ms; }
    .ca-th-sort:hover .ca-sort-icons--hover { opacity: 1; }
    .ca-sort-arrow { display: block; transition: color 120ms; }
    .ca-sort-arrow.ca-sort-active { color: #282c2f; }

    /* Patient cell — two lines */
    .ca-td-patient { white-space: normal !important; vertical-align: middle !important; }
    .ca-patient-name { font-weight: 500; font-size: 16px; line-height: 24px; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ca-patient-pid  { font-size: 14px; line-height: 20px; color: #64676a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Order name cell — two-line layout */
    .ca-td-order-name { white-space: normal !important; vertical-align: middle !important; }
    .ca-order-name-primary { font-weight: 500; font-size: 16px; line-height: 24px; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ca-order-name-secondary { font-size: 14px; line-height: 20px; color: #64676a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* Tasks cell */
    .ca-td-tasks { vertical-align: middle !important; white-space: nowrap; }
    .ca-tasks-warn { display: inline-flex; align-items: center; margin-right: 4px; vertical-align: middle; }
    /* Status cell — vertical-align only on the td; flex lives in the inner wrapper */
    .ca-td-status { vertical-align: middle !important; }
    .ca-status-inner { display: flex; align-items: center; gap: 4px; }

    /* Status pill — transparent, icon + text (Figma LOP-order-statuses, FilledStatus component) */
    .ca-status-pill {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 0 8px; border: none; border-radius: 6px;
      background: transparent; cursor: pointer; font-size: 14px;
      font-family: 'Inter', sans-serif; font-weight: 400;
      white-space: nowrap; color: #282c2f;
    }
    .ca-status-pill:hover { background: #f0f0f1; }
    .ca-status-icon { display: inline-flex; align-items: center; flex-shrink: 0; width: 16px; height: 16px; }
    .ca-status-icon svg { display: block; }
    .ca-info { margin-left: 4px; display: inline-flex; align-items: center; vertical-align: middle; cursor: help; }
    .ca-module-close { background: none; border: none; padding: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 6px; opacity: 0.7; }
    .ca-module-close:hover { opacity: 1; background: #f0f0f1; }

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
      padding: 8px 8px 8px 16px;
      gap: 8px;
    }
    .ca-orders-area .ca-table-scroll {
      flex: 1; overflow-y: auto; overflow-x: auto;
      min-width: 0;
    }

    /* Selected order row highlight */
    .ca-row-selected td { background: #eef3fe !important; }

    /* ---- Detail panel (Spine card shape) ---- */
    .ca-detail-panel {
      width: 520px; flex-shrink: 0;
      display: flex; flex-direction: column;
      background: var(--bg-card-default, #fff);
      border: 1px solid var(--light-border, #cbcccd);
      border-radius: var(--borderradius_one-and-half, 12px);
      overflow: hidden;
      box-shadow: 0 3px 6px var(--softshadow, rgba(48,52,55,0.05));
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

    /* ── Detail panel: header ── */
    .ca-dp-panel-label {
      font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 500;
      color: #282c2f; flex: 1;
    }
    .ca-dp-subtitle-row {
      display: flex; align-items: center; gap: 0;
      padding: 4px 16px 4px; flex-shrink: 0; flex-wrap: nowrap;
    }
    .ca-dp-order-name {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600;
      color: #282c2f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      flex-shrink: 1; min-width: 0;
    }
    .ca-dp-order-type {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
      white-space: nowrap; flex-shrink: 0;
    }

    /* Meta row: single text */
    .ca-dp-meta {
      display: flex; align-items: center;
      padding: 0 16px 8px;
      flex-shrink: 0;
    }
    .ca-dp-meta-text {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      color: #282c2f;
    }

    /* Severity badge (Critical / Immediate) */
    .ca-dp-severity-badge {
      display: inline-flex; align-items: center; margin: 0 16px 10px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      background: #bc2426; color: #f6f6f7;
      border: 1px solid #fff;
      border-radius: 6px; padding: 0 9px; height: 28px;
      flex-shrink: 0; align-self: flex-start;
    }

    /* Info card (Patient / Deadline / Clinical notes) */
    .ca-dp-info-card {
      padding: 10px 16px 12px;
      border-bottom: 1px solid #edeeee;
      display: flex; flex-direction: column; gap: 4px;
      flex-shrink: 0;
    }
    .ca-dp-info-row {
      display: flex; align-items: flex-start; gap: 0;
    }
    .ca-dp-info-label {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #64676a;
      font-weight: 500; white-space: nowrap;
      min-width: 200px; width: 200px; flex-shrink: 0;
    }
    .ca-dp-info-value {
      font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      word-break: break-word; flex: 1; min-width: 0;
    }
    .ca-dp-info-value--muted {
      color: #282c2f; font-size: 16px; line-height: 1.5;
    }

    /* Scrollable body */
    .ca-dp-body { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 0 0 8px; min-height: 0; }

    /* Section block */
    .ca-dp-section {
      padding: 0;
      border-bottom: 1px solid #edeeee;
    }
    .ca-dp-section:last-child { border-bottom: none; }

    /* Section title — has its own horizontal padding */
    .ca-dp-section-title {
      display: flex; align-items: center; gap: 6px;
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600;
      color: #282c2f; margin-bottom: 0;
      padding: 12px 16px 8px;
    }

    /* Details section: padding for the rows; title overrides its own padding to avoid double-indent */
    .ca-dp-details-section {
      padding: 12px 16px 12px;
    }
    .ca-dp-details-section .ca-dp-section-title {
      padding: 0 0 8px 0;
    }

    .ca-dp-add-task-btn {
      width: 32px; height: 32px; padding: 0; display: flex; align-items: center;
      justify-content: center; border: 1px solid var(--light-border, #cbcccd); border-radius: 6px;
      background: #fff; cursor: pointer; flex-shrink: 0; color: #1861f2;
    }
    .ca-dp-add-task-btn:hover { background: #f0f4ff; border-color: #1861f2; }
    /* Force Spine icon mask to show in black */
    .ca-dp-add-task-btn .icon { background-color: #282c2f; }

    .ca-dp-tasks-hint {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
      margin: 0 16px 8px; font-style: italic;
    }

    /* ── Performed tasks collapsible section ── */
    /* Title button — matches Next tasks section title style, no border-top separator */
    .ca-dp-collapsible-header {
      display: flex; align-items: center; gap: 8px; width: 100%;
      padding: 12px 16px 8px; background: none; border: none; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600; line-height: 24px;
      color: #282c2f;
    }
    .ca-dp-collapsible-header:hover { background: #f4f5f7; }
    .ca-dp-collapsible-count {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 20px; height: 20px; padding: 0 5px; border-radius: 10px;
      background: #e0e1e3; font-size: 12px; font-weight: 500; color: #64676a;
    }
    .ca-dp-collapsible-chevron { margin-left: auto; display: flex; align-items: center; transition: transform 0.2s; }
    .ca-dp-collapsible-chevron--open { transform: rotate(180deg); }

    /* Performed tasks accordion — same chrome and margins as Next tasks */
    .ca-dp-performed-section .ca-dp-task-accordion {
      margin-top: 0;
    }
    .ca-dp-performed-section .accordion-item {
      border: none !important; border-radius: 0 !important;
      background: #fff;
      border-bottom: 1px solid #cbcccd !important;
    }
    /* Override accordion-button chevron — we render our own chevron */
    .ca-dp-perf-btn.accordion-button::after { display: none !important; }
    .ca-dp-perf-btn.accordion-button {
      display: flex; flex-direction: row !important; align-items: center; gap: 8px;
      padding: 8px 16px; background: transparent !important; box-shadow: none !important;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400; color: #282c2f;
      border-radius: 0 !important; cursor: pointer;
    }
    .ca-dp-perf-btn.accordion-button:hover { background: rgba(0,0,0,0.03) !important; }
    /* Chevron in performed task header */
    .ca-dp-perf-chevron {
      display: flex; align-items: center; flex-shrink: 0; margin-left: 4px;
      transition: transform 0.2s;
    }
    .ca-dp-perf-chevron--open { transform: rotate(180deg); }
    /* Date/time cluster in performed header */
    .ca-dp-perf-date { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .ca-dp-perf-date-val {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 700;
      color: #282c2f; white-space: nowrap;
    }
    .ca-dp-perf-time-val {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      color: #64676a; white-space: nowrap; width: 44px;
    }
    /* Performed task body rows — 200px label, 16px value per Figma */
    .ca-dp-perf-body {
      padding: 8px 16px 12px; display: flex; flex-direction: column; gap: 8px;
    }
    .ca-dp-perf-row { display: flex; align-items: flex-start; width: 100%; }
    .ca-dp-perf-label {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      color: #64676a; width: 200px; flex-shrink: 0; line-height: 20px;
    }
    .ca-dp-perf-value {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      color: #282c2f; flex: 1; min-width: 0; line-height: 24px;
    }

    /* ── ngb accordion overrides for task list ── */
    .ca-dp-task-accordion {
      margin: 0 16px 12px;
      width: calc(100% - 32px);
    }
    /* Strip the outer top/bottom border that accordion-bordered adds — panel card provides the container */
    .ca-dp-task-accordion.accordion-bordered {
      border-top: none !important;
      border-bottom: none !important;
    }
    /* Header element */
    .ca-dp-acc-header.accordion-header {
      margin: 0; padding: 0;
    }
    /* Accordion button: custom content layout */
    .ca-dp-acc-btn.accordion-button {
      display: flex; flex-direction: row !important; align-items: center; gap: 8px;
      padding: 8px 16px;
      background: transparent !important;
      color: inherit;
      box-shadow: none !important;
      font-family: 'Inter', sans-serif; font-size: 14px;
      border-radius: 0 !important;
    }
    .ca-dp-acc-btn.accordion-button:not(.collapsed) {
      background: transparent !important;
    }
    .ca-dp-acc-btn.accordion-button:hover {
      background: rgba(0,0,0,0.03) !important;
    }
    /* Push ngb's built-in chevron to the far right */
    .ca-dp-acc-btn.accordion-button::after {
      margin-left: auto; flex-shrink: 0;
      width: 16px; height: 16px; background-size: 16px;
    }
    /* Body: no extra padding, just top border from Spine bordered */
    .ca-dp-task-accordion .accordion-body {
      padding: 0;
    }

    .ca-dp-task-status-icon { flex-shrink: 0; display: flex; align-items: center; }
    .ca-dp-task-name {
      flex: 1; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      color: #282c2f; min-width: 0; line-height: 1.4;
      text-align: left; white-space: normal;
    }

    /* Task right-side sched info: clock + next time */
    .ca-dp-task-sched { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .ca-dp-task-next {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 700;
      color: #282c2f; white-space: nowrap;
    }
    /* Frequency label (e.g. "every 4h") — right slot, gray */
    .ca-dp-task-freq-label {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      color: #64676a; width: 80px; flex-shrink: 0; text-align: left; white-space: nowrap;
    }
    /* "if needed" label — right slot, primary */
    .ca-dp-task-ifneeded {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      color: #282c2f; width: 80px; flex-shrink: 0; text-align: left; white-space: nowrap;
    }

    /* Expanded detail */
    .ca-dp-task-detail {
      background: #fff;
      padding: 8px 16px 12px;
      display: flex; flex-direction: column; gap: 8px;
    }

    /* Schedule section: label row + chips row */
    .ca-dp-sched-section { display: flex; flex-direction: column; gap: 4px; }
    .ca-dp-sched-header {
      display: flex; align-items: center; justify-content: space-between; height: 24px;
    }
    .ca-dp-sched-title {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 700; color: #282c2f;
    }
    .ca-dp-sched-chips {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-height: 32px;
    }
    .ca-dp-sched-sep {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
    }

    .ca-dp-detail-row {
      display: flex; align-items: center; justify-content: space-between;
      min-height: 32px; gap: 8px;
    }
    .ca-dp-detail-row--info { align-items: flex-start; min-height: 20px; gap: 0; }
    .ca-dp-detail-label {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      color: #282c2f; white-space: nowrap; flex-shrink: 0;
    }
    /* Details section label override */
    .ca-dp-detail-row--info .ca-dp-detail-label {
      font-size: 14px; font-weight: 400; color: #64676a;
      min-width: 150px; width: 150px;
    }
    .ca-dp-detail-value {
      font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      width: 210px; flex: none;
      display: flex; align-items: center; gap: 4px;
    }
    /* Details section value: stretch */
    .ca-dp-detail-row--info .ca-dp-detail-value {
      flex: 1; width: auto; min-width: 0; display: block;
      font-size: 14px;
    }
    .ca-dp-detail-text { font-size: 14px; color: #282c2f; }
    .ca-dp-detail-muted { color: #64676a; font-style: italic; }
    /* Status comment row */
    .ca-dp-status-comment-row { align-items: flex-start; }
    .ca-dp-status-comment-row .ca-dp-detail-value { flex: 1; width: auto; display: block; }
    .ca-dp-detail-label--required::after { content: ' *'; color: #c0392b; }
    .ca-dp-comment-textarea {
      width: 100%; font-family: 'Inter', sans-serif; font-size: 14px;
      border: 1px solid #c5c7d0; border-radius: 4px; padding: 6px 8px;
      resize: vertical; color: #282c2f;
    }
    .ca-dp-comment-textarea:focus { outline: none; border-color: #1861f2; }
    .ca-dp-comment-actions { display: flex; justify-content: flex-end; }

    /* Schedule chips — gray per Figma */
    .ca-dp-freq-chip {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      background: #d1d4df; color: #282c2f; border: 1px solid #fff;
      border-radius: 6px; padding: 0 9px; height: 28px;
      display: inline-flex; align-items: center;
      white-space: nowrap;
    }
    .ca-dp-sched-chip {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      background: #d1d4df; color: #282c2f; border: 1px solid #fff;
      border-radius: 6px; padding: 0 9px; height: 28px;
      display: inline-flex; align-items: center;
      white-space: nowrap;
    }
    .ca-dp-sched-edit-btn {
      background: none; border: none; cursor: pointer; padding: 2px;
      display: flex; align-items: center; color: #64676a;
      border-radius: 4px;
    }
    .ca-dp-sched-edit-btn:hover { background: #edeeee; }

    /* Schedule view — status select dropdown */
    .ca-dp-status-select { width: 160px; flex-shrink: 0; }

    /* Responsible clinician input */
    .ca-dp-text-input {
      width: 100%; height: 32px; border: 1px solid #86888b; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      padding: 0 8px; outline: none; background: #fff;
    }
    .ca-dp-text-input:focus { border-color: #1861f2; }

    /* Billing dropdown */
    .ca-dp-select {
      width: 100%; height: 32px; border: 1px solid #86888b; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      padding: 0 8px; outline: none; background: #fff; cursor: pointer;
    }
    .ca-dp-select:focus { border-color: #1861f2; }

    /* Read-only display field (estimated time) */
    .ca-dp-field-readonly {
      width: 100%; height: 32px; background: #f6f6f7; border: 1px solid #f6f6f7;
      border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      display: flex; align-items: center; padding: 0 8px;
    }

    /* Time spent */
    .ca-dp-time-wrap { display: flex; align-items: center; gap: 6px; }
    .ca-dp-time-input {
      flex: 1; height: 32px; border: 1px solid #86888b; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      padding: 0 8px; outline: none; background: #fff;
    }
    .ca-dp-time-input:focus { border-color: #1861f2; }
    .ca-dp-time-unit {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #64676a; white-space: nowrap;
    }

    /* Details section link — underlined, primary text color */
    .ca-dp-source-link {
      font-family: 'Inter', sans-serif; font-size: 16px;
      color: #282c2f; text-decoration: underline; cursor: pointer;
    }

    /* Actions button in subtitle row — matches Figma DS_Basic button Type=Secondary (Grey) Size=S */
    .ca-dp-actions-wrap { position: relative; flex-shrink: 0; margin-left: auto; }
    .ca-dp-actions-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      height: 32px; min-width: 64px; padding: 1px 9px;
      background: var(--color-secondary, #ddddde);
      border: 1px solid var(--color-secondary, #ddddde);
      border-radius: var(--borderradius_threequarter, 6px);
      cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: var(--fontsize_xss, 14px);
      font-weight: 500; color: var(--text-dark, #282c2f);
      white-space: nowrap;
    }
    .ca-dp-actions-btn:hover { background: #c8c9ca; border-color: #c8c9ca; }
    .ca-dp-actions-menu {
      position: absolute; top: calc(100% + 4px); right: 0; z-index: 120;
      background: #fff; border: 1px solid #edeeee; border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.12); min-width: 168px; padding: 4px 0;
    }
    .ca-dp-actions-item {
      display: flex; align-items: center; width: 100%;
      padding: 8px 14px; background: none; border: none; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      text-align: left;
    }
    .ca-dp-actions-item:hover { background: #f0f4ff; }
    .ca-dp-actions-item--danger { color: #bc2426; }
    .ca-dp-actions-item--danger:hover { background: #fff5f5; }
    .ca-dp-actions-divider { height: 1px; background: #edeeee; margin: 3px 0; }

    /* Cancel confirmation dialog */
    .ca-cancel-backdrop {
      position: fixed; inset: 0; z-index: 1050;
      background: rgba(48,52,55,0.45);
      display: flex; align-items: center; justify-content: center;
    }
    .ca-cancel-dialog {
      background: #fff; border-radius: 16px;
      box-shadow: 0 3px 18px rgba(48,52,55,0.25);
      width: 400px; max-width: calc(100vw - 32px); overflow: hidden;
    }
    .ca-cancel-header {
      display: flex; align-items: flex-start; gap: 12px; padding: 24px 20px 16px;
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
      font-family: 'Inter', sans-serif; font-size: 14px; color: #4a4f53; margin: 0; line-height: 1.55;
    }
    .ca-cancel-close {
      flex-shrink: 0; width: 32px; height: 32px; border: none; background: none;
      cursor: pointer; border-radius: 8px; display: flex; align-items: center;
      justify-content: center; color: #64676a; padding: 0;
    }
    .ca-cancel-close:hover { background: #f0f2f3; }
    .ca-cancel-footer {
      display: flex; gap: 10px; padding: 12px 20px 20px; justify-content: flex-end;
    }
    .ca-cancel-btn {
      height: 40px; border-radius: 8px; border: none; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      padding: 0 20px;
    }
    .ca-cancel-btn--primary { background: #c53030; color: #fff; }
    .ca-cancel-btn--primary:hover { background: #a52525; }
    .ca-cancel-btn--secondary { background: #f0f2f3; color: #282c2f; }
    .ca-cancel-btn--secondary:hover { background: #e0e3e5; }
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
    .ca-schedule-area { flex: 1; overflow: hidden; display: flex; flex-direction: row; padding-left: 16px; gap: 8px; }
    .ca-schedule { flex: 1; overflow: hidden; display: flex; flex-direction: column; min-width: 0; }
    .ca-sched-v2-task-name-cell--clickable { cursor: pointer; }
    .ca-sched-v2-task-name-cell--clickable:hover { background: rgba(0,0,0,0.04); }

    /* Nav prev/next buttons */
    .ca-sched-nav-btn {
      width: 32px; height: 32px; padding: 0; display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; color: #282c2f;
    }
    .ca-sched-date-field {
      display: flex; align-items: center; gap: 6px;
      height: 32px; padding: 0 10px;
      border: 1px solid #cbcccd; border-radius: 4px;
      background: #fff; min-width: 160px;
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 400; color: #282c2f;
      cursor: default; user-select: none;
    }
    .ca-sched-date-text { white-space: nowrap; flex: 1; }
    .ca-sched-date-edit { opacity: 0.45; flex-shrink: 0; display: inline-block; vertical-align: middle; }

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

    /* Patient selector (patient view — kept for embedded use) */
    .ca-sched-patient-header {
      display: flex; align-items: center; gap: 8px; flex-shrink: 0;
      padding: 8px 12px; background: #f0f5ff; border-bottom: 1px solid #cbcccd;
    }

    /* Unit filter bar */
    .ca-sched-filters {
      display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; flex-shrink: 0;
      padding: 8px 12px; background: #fafafa; border-bottom: 1px solid #cbcccd;
    }
    .ca-sched-filter-group { display: flex; flex-direction: column; gap: 3px; }
    .ca-sched-filter-label {
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 600;
      color: #64676a; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .ca-sched-unit-dd-btn { display: flex; align-items: center; gap: 6px; min-width: 120px; justify-content: space-between; }
    .ca-sched-dd-arrow { font-size: 10px; color: #64676a; }
    .ca-sched-unit-dd-panel {
      position: absolute; top: 100%; left: 0; margin-top: 4px;
      background: #fff; border: 1px solid #cbcccd; border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.10); z-index: 200;
      min-width: 140px; padding: 6px 0;
    }
    .ca-sched-dd-option {
      display: flex; align-items: center; padding: 6px 12px;
      font-size: 13px; font-weight: 500; cursor: pointer;
      white-space: nowrap;
    }
    .ca-sched-dd-option:hover { background: #f0f5ff; }

    /* Unit accordion — Spine accordion-alt style, sticky header */
    .ca-sched-accordion { display: flex; flex-direction: column; }
    .ca-sched-accordion .accordion-item { border-radius: 0 !important; border-left: none !important; border-right: none !important; }
    .ca-sched-accordion .accordion-header {
      position: sticky; top: 36px; z-index: 40;
    }
    .ca-sched-accordion .accordion-button {
      font-family: 'Inter', sans-serif !important;
      font-size: 12px !important; font-weight: 700 !important;
      text-transform: uppercase !important; letter-spacing: 0.6px !important;
      box-shadow: none !important;
    }
    .ca-sched-accordion .accordion-collapse { border: none; }
    .ca-sched-accordion .accordion-body { padding: 0 !important; }

    /* Overdue-on-other-days indicator badge */
    .ca-sched-overdue-badge {
      display: inline-flex; align-items: center; justify-content: center;
      width: 18px; height: 18px; border-radius: 50%;
      background: #bc2426; color: #fff;
      font-size: 11px; font-weight: 700; flex-shrink: 0;
      cursor: help;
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

    /* Patient accordion row — Spine Basic accordion style */
    .ca-sched-patient-row {
      display: flex; border-bottom: 1px solid #e4e5e7;
    }
    .ca-sched-patient-row + .ca-sched-patient-row { margin-top: 4px; }
    .ca-sched-patient-label {
      width: 240px; min-width: 240px; flex-shrink: 0;
      display: flex; align-items: center; gap: 8px;
      padding: 8px 10px; border-right: 1px solid #cbcccd;
      background: #f0f1f2; position: sticky; left: 0; z-index: 30;
      cursor: pointer; overflow: hidden;
      transition: background 120ms;
    }
    .ca-sched-patient-label:hover { background: #e6e7e9; }
    .ca-sched-patient-chevron {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; flex-shrink: 0;
      font-size: 14px; color: #1861f2; font-weight: 700;
    }
    .ca-sched-patient-name { font-size: 13px; font-weight: 700; color: #1a1f24; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ca-sched-patient-summary-lane { background: #f9fafb; }
    .ca-sched-patient-row:hover .ca-sched-patient-summary-lane { background: rgba(24,97,242,0.03); }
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
    .ca-dot-completed     { background: #2e9e6a; border-color: #2e9e6a; }
    .ca-dot-not-performed { background: #fff;    border-color: #a0a4a8; }
    .ca-dot-overdue       { background: #bc2426; border-color: #bc2426; }

    /* If-needed chips */
    .ca-sched-if-needed-chip {
      font-size: 11px; color: #64676a; background: #f6f6f7;
      border: 1px dashed #a0a4a8; border-radius: 12px; padding: 1px 8px;
      white-space: nowrap; flex-shrink: 0;
    }

    /* ── Schedule toolbar inside tab bar (Figma DS 197:260648) ── */
    .ca-sched-tab-toolbar {
      display: flex; align-items: center; gap: 6px; margin-left: auto; flex-shrink: 0;
    }
    .ca-sched-v2-dd-btn   { display: flex; align-items: center; gap: 4px; min-width: 80px; justify-content: space-between; }

    /* Occurrence label text */
    .ca-sched-v2-occ-btn  { flex-direction: row; gap: 3px; width: auto; max-width: 56px; overflow: visible; }
    .ca-sched-v2-occ-lbl  {
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 500;
      color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      flex-shrink: 1; min-width: 0;
    }

    /* Notizen row */
    .ca-sched-v2-notes-row { height: auto; min-height: 28px; }
    .ca-sched-v2-notes-text {
      flex: 1; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 12px;
      color: #282c2f; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      align-self: center; display: flex; align-items: center; gap: 0;
    }
    .ca-sched-if-needed-band { position: relative; overflow: visible; }
    .ca-sched-if-needed-perf-icon {
      position: absolute; top: 50%; transform: translate(-50%, -50%);
      display: flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; cursor: default; pointer-events: auto;
    }
    .ca-sched-v2-notes-qualifier {
      color: #64676a; font-style: italic;
    }

    /* ===================== SCHEDULE V2 (Figma DS 210:33796) ===================== */

    /* Outer container */
    .ca-sched-v2-wrap {
      flex: 1; display: flex; flex-direction: column; overflow: hidden;
      margin-top: -1px; /* absorb the tabs-row bottom border */
    }

    /* Sticky time-header row */
    .ca-sched-v2-hdr {
      display: flex; flex-shrink: 0; align-items: center;
      background: #ffffff; height: 28px;
      border-bottom: none;
      position: sticky; top: 0; z-index: 40;
      overflow: visible; min-width: max-content;
    }
    .ca-sched-v2-hdr .ca-sched-v2-lc { height: 28px; align-self: auto; background: #ffffff !important; border-right: none; }
    .ca-sched-v2-hdr .ca-sched-v2-tc { background: #ffffff !important; }

    /* Fixed label column (shared by header + rows) */
    .ca-sched-v2-lc {
      width: 251px; min-width: 251px; flex-shrink: 0;
      border-right: 1px solid #cbcccd;
      align-self: stretch; display: flex; align-items: center;
      position: sticky; left: 0; z-index: 10;
      background: inherit; overflow: visible;
    }

    /* Time cells — 60px each */
    .ca-sched-v2-tc {
      width: 60px; min-width: 60px; flex-shrink: 0;
      border-right: none;
      align-self: stretch;
      display: flex; align-items: center;
      position: relative;
      background: #ffffff;
    }

    /* More/actions column — hidden */
    .ca-sched-v2-more-hdr, .ca-sched-v2-more-cell {
      width: 0; min-width: 0; overflow: hidden;
      border-left: none;
      display: none;
    }

    /* Time label strip — no cell borders, just floating labels */
    .ca-sched-v2-hdr-strip {
      flex: 1; position: relative; align-self: stretch;
      width: calc(24 * 60px);
      min-width: calc(24 * 60px);
    }

    /* Time label (positioned absolutely inside the strip) */
    .ca-sched-v2-tc-label {
      position: absolute; top: 50%; transform: translateY(-50%);
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 500;
      color: #64676a; white-space: nowrap; padding-left: 3px;
      pointer-events: none;
    }

    /* Scrollable body */
    .ca-sched-v2-body-wrap {
      flex: 1; overflow: auto;
    }
    /* Inner wrapper — full content height, containing block for nowline */
    .ca-sched-v2-inner-wrap {
      position: relative; display: flex; flex-direction: column;
      min-width: max-content; min-height: 100%;
    }

    /* Now-line */
    .ca-sched-v2-nowline {
      position: absolute; top: 0; bottom: 0;
      left: calc(251px + var(--now-col, 0px));
      width: 1px; background: #1861f2; z-index: 20; pointer-events: none;
    }
    .ca-sched-v2-nowline::before {
      content: ''; position: absolute; top: 0; left: -4px;
      width: 9px; height: 9px; border-radius: 50%; background: #1861f2;
    }

    /* Unit section header */
    .ca-sched-v2-unit-hdr {
      display: flex; align-items: center; height: 28px; flex-shrink: 0;
      background: #f0f1f2; border-bottom: 1px solid #cbcccd; border-top: 2px solid #cbcccd;
      padding: 0 12px; position: sticky; top: 28px; z-index: 30; min-width: max-content;
    }
    .ca-sched-v2-unit-label {
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 700;
      color: #64676a; text-transform: uppercase; letter-spacing: 0.6px;
    }

    /* Patient header row */
    .ca-sched-v2-patient-hdr-row {
      display: flex; align-items: center; height: 40px; flex-shrink: 0;
      background: #edeeee; border-bottom: 1px solid #cbcccd; min-width: max-content;
    }
    .ca-sched-v2-patient-hdr-row .ca-sched-v2-lc { background: #edeeee; }
    /* fill div — no grid lines on the patient name band */
    .ca-sched-v2-patient-hdr-fill { flex: 1; align-self: stretch; background: #edeeee; }
    .ca-sched-v2-patient-name-cell {
      display: flex; align-items: center; gap: 6px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600;
      color: #282c2f; padding: 0 10px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    /* Task rows */
    .ca-sched-v2-task-row {
      display: flex; align-items: center; height: 32px; flex-shrink: 0;
      background: #fff; border-bottom: 1px solid #edeeee; min-width: max-content;
    }
    .ca-sched-v2-task-row .ca-sched-v2-lc { background: #ffffff; }
    .ca-sched-v2-row-alt { background: #f6f6f7; }
    .ca-sched-v2-row-alt .ca-sched-v2-lc { background: #f6f6f7 !important; }
    .ca-sched-v2-row-alt .ca-sched-v2-tc { background: #f6f6f7 !important; }
    .ca-sched-v2-task-name-cell {
      display: flex; align-items: center; gap: 5px;
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 400;
      color: #282c2f; padding: 0 10px;
      overflow: hidden;
    }
    .ca-sched-task-name-text {
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0;
    }
    .ca-sched-crit-icon { display: inline-flex; align-items: center; flex-shrink: 0; }

    /* Occurrence cells */
    .ca-sched-v2-occ-cell {
      justify-content: center; cursor: default; overflow: visible;
    }
    .ca-sched-v2-occ-cell:hover { background: rgba(24, 97, 242, 0.05); }

    /* Occurrence button */
    .ca-sched-v2-occ-btn {
      background: none; border: none; cursor: pointer; padding: 0;
      display: flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; border-radius: 4px;
      transition: background 0.1s;
    }
    .ca-sched-v2-occ-btn:hover { background: rgba(24, 97, 242, 0.1); }

    /* Status icon inside button — sized at 22px so it fits without clipping */
    .ca-sched-v2-occ-icon { display: flex; align-items: center; justify-content: center; }
    .ca-sched-v2-occ-icon svg { width: 22px; height: 22px; display: block; overflow: visible; }

    /* More button */
    .ca-sched-v2-more-btn {
      background: none; border: none; cursor: pointer; padding: 4px;
      font-size: 16px; color: #64676a; border-radius: 4px; line-height: 1;
    }
    .ca-sched-v2-more-btn:hover { background: rgba(0,0,0,0.06); color: #282c2f; }

    /* Execution panel overlay */
    /* Status change dropdown */
    .ca-status-dd-backdrop {
      position: fixed; inset: 0; z-index: 1050;
    }
    .ca-status-dd {
      position: fixed; z-index: 1051;
      background: #ffffff; border: 1px solid #cbcccd;
      border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.14);
      min-width: 195px; padding: 4px 0; overflow: hidden;
    }
    .ca-status-dd-header {
      padding: 8px 14px 6px; font-family: 'Inter', sans-serif;
      font-size: 11px; font-weight: 600; color: #64676a;
      text-transform: uppercase; letter-spacing: 0.5px;
      border-bottom: 1px solid #f0f1f2; margin-bottom: 2px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px;
    }
    .ca-status-dd-item {
      display: flex; align-items: center; gap: 9px;
      padding: 8px 14px; width: 100%; text-align: left;
      background: none; border: none; cursor: pointer;
      font-size: 14px; font-family: 'Inter', sans-serif; color: #282c2f;
      white-space: nowrap;
    }
    .ca-status-dd-item:hover { background: #f0f1f2; }
    .ca-status-dd-item--active { background: #eef3ff; font-weight: 500; }
    .ca-status-dd-item .ca-status-icon { flex-shrink: 0; }
    .ca-status-pill-caret { flex-shrink: 0; color: #64676a; margin-left: 2px; }
    .ca-status-pill--readonly { cursor: default; pointer-events: none; border-color: transparent; background: transparent; }

    /* Status dropdown — current-status chip row */
    .ca-status-dd-current { padding: 8px 10px 4px; }
    .ca-status-dd-chip {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 8px 4px 8px; border-radius: 20px;
      background: #eef3ff; border: 1px solid #c5d0ff;
      font-size: 13px; font-family: 'Inter', sans-serif; color: #282c2f;
      white-space: nowrap;
    }
    .ca-status-dd-chip-x {
      display: inline-flex; align-items: center; justify-content: center;
      background: none; border: none; cursor: pointer;
      width: 16px; height: 16px; border-radius: 50%;
      font-size: 14px; line-height: 1; color: #64676a; padding: 0;
    }
    .ca-status-dd-chip-x:hover { background: #d8e0f5; color: #282c2f; }

    /* Reason backdrop (transparent, click-away to close) */
    .ca-reason-backdrop {
      position: fixed; inset: 0; z-index: 1051; background: transparent;
    }
    /* Reason popup - anchored near selection */
    .ca-reason-popup {
      position: fixed; z-index: 1052;
      background: #fff; border: 1px solid #d0d1d2; border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.16);
      width: 340px; padding: 18px 18px 14px;
      display: flex; flex-direction: column; gap: 14px;
    }
    .ca-reason-popup-label {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600;
      color: #282c2f;
    }
    /* If-needed modal (kept centered, no anchor position) */
    .ca-reason-modal {
      position: fixed; z-index: 1052;
      top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: #fff; border: 1px solid #cbcccd; border-radius: 10px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
      width: 320px; padding: 20px 20px 16px;
      display: flex; flex-direction: column; gap: 12px;
    }
    .ca-reason-modal-title {
      font-family: 'Inter', sans-serif; font-size: 15px; font-weight: 600;
      color: #282c2f;
    }
    .ca-reason-textarea {
      width: 100%; border: 1px solid #cbcccd; border-radius: 6px;
      padding: 8px 10px; font-size: 14px; font-family: 'Inter', sans-serif;
      resize: vertical; min-height: 72px; outline: none;
    }
    .ca-reason-textarea:focus { border-color: #0097ff; box-shadow: 0 0 0 2px rgba(0,151,255,0.15); }
    .ca-reason-modal-actions { display: flex; gap: 8px; }
    .ca-reason-save-btn {
      flex: 1; padding: 8px 0; border: none; border-radius: 6px;
      background: #018A01; color: #fff; font-weight: 600; font-size: 14px;
      cursor: pointer; font-family: 'Inter', sans-serif;
    }
    .ca-reason-save-btn:hover { background: #016b01; }
    .ca-reason-cancel-btn {
      flex: 1; padding: 8px 0; border: 1px solid #cbcccd; border-radius: 6px;
      background: #f0f1f2; color: #282c2f; font-size: 14px;
      cursor: pointer; font-family: 'Inter', sans-serif;
    }
    .ca-reason-cancel-btn:hover { background: #e4e5e6; }

    /* If-needed record button */
    .ca-sched-if-needed-chip--clickable {
      cursor: pointer;
    }
    .ca-sched-if-needed-chip--clickable:hover {
      background: #c5d0ff; border-color: #7b8fd4;
    }

    /* If-needed recording modal time row */
    .ca-ifneeded-time-row { display: flex; align-items: center; gap: 10px; }
    .ca-ifneeded-time-label { font-size: 13px; color: #64676a; white-space: nowrap; flex-shrink: 0; }
    .ca-ifneeded-time-input {
      flex: 1; border: 1px solid #cbcccd; border-radius: 6px;
      padding: 5px 8px; font-size: 14px; outline: none;
    }
    .ca-ifneeded-time-input:focus { border-color: #0097ff; }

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
    .ca-exec-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; margin-bottom: 4px; }
    .ca-exec-field-row { margin-bottom: 10px; }
    .ca-exec-field-label { font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600; color: #282c2f; display: block; margin-bottom: 2px; }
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
  /** Emitted when the user clicks the close button */
  @Output() closed = new EventEmitter<void>();

  closeModule() {
    this.closed.emit();
  }

  private ordersService = inject(OrdersService);
  private modalService  = inject(NgbModal);
  private toastService  = inject(SpineToastService);

  @ViewChild('orderCompletionTpl') private orderCompletionTpl!: TemplateRef<any>;
  @ViewChild('occCompletionTpl')   private occCompletionTpl!: TemplateRef<any>;
  @ViewChild('taskRowCompletionTpl') private taskRowCompletionTpl!: TemplateRef<any>;
  @ViewChild('schedCompletionTpl') private schedCompletionTpl!: TemplateRef<any>;
  @ViewChild('reasonTpl')          private reasonTpl!: TemplateRef<any>;
  private activeCompletionModalRef: NgbModalRef | null = null;

  reasonState: { title: string; placeholder: string; reason: string; applyFn: (r: string) => void } | null = null;

  private openReasonModal(title: string, placeholder: string, applyFn: (r: string) => void): void {
    this.reasonState = { title, placeholder, reason: '', applyFn };
    this.activeCompletionModalRef = this.modalService.open(this.reasonTpl, { centered: true });
    this.activeCompletionModalRef.dismissed.subscribe(() => { this.reasonState = null; this.activeCompletionModalRef = null; });
  }

  confirmReason(): void {
    if (!this.reasonState || !this.reasonState.reason.trim()) return;
    this.reasonState.applyFn(this.reasonState.reason.trim());
    this.activeCompletionModalRef?.close();
    this.activeCompletionModalRef = null;
    this.reasonState = null;
  }

  cancelReasonModal(): void {
    this.activeCompletionModalRef?.dismiss();
    this.activeCompletionModalRef = null;
    this.reasonState = null;
  }
  private sanitizer     = inject(DomSanitizer);

  showFilterPanel    = false;
  showOrderTypeSub   = false;
  filterAssignedToMe = true;
  filterAssignedByMe = false;
  filterDueToday     = false;
  filterOrderTypes   = new Set<string>();
  readonly allOrderTypes = ['Ward order', 'Referral order'];

  get filterOrderTypesArray(): string[] { return [...this.filterOrderTypes]; }
  get anyFilterActive(): boolean {
    return this.filterAssignedToMe || this.filterAssignedByMe ||
           this.filterDueToday || this.filterOrderTypes.size > 0;
  }

  clearFilters(): void {
    this.filterAssignedToMe = false;
    this.filterAssignedByMe = false;
    this.filterDueToday     = false;
    this.filterOrderTypes   = new Set<string>();
    this.showFilterPanel    = false;
  }

  toggleAssignedToMe() {
    this.filterAssignedToMe = !this.filterAssignedToMe;
    this.showFilterPanel = false;
  }
  toggleAssignedByMe() {
    this.filterAssignedByMe = !this.filterAssignedByMe;
    this.showFilterPanel = false;
  }
  toggleDueTodayFilter() {
    this.filterDueToday = !this.filterDueToday;
    this.showFilterPanel = false;
  }
  toggleOrderType(ot: string) {
    if (this.filterOrderTypes.has(ot)) this.filterOrderTypes.delete(ot);
    else this.filterOrderTypes.add(ot);
    this.filterOrderTypes = new Set(this.filterOrderTypes); // trigger CD
  }

  @HostListener('document:click')
  onDocClick() { this.showFilterPanel = false; this.showOrderTypeSub = false; }

  activeTab = 'orders';
  overdueFirst = false;
  showOverdueBanner = true;  // dismissible overdue tasks banner

  get overdueTaskCount(): number {
    return this.taskRows.filter(t => this.isTaskOverdue(t)).length;
  }

  get overduePatientCount(): number {
    const pids = new Set(this.taskRows.filter(t => this.isTaskOverdue(t)).map(t => t.pid));
    return pids.size;
  }
  showColumnConfig = false;

  // ---- Schedule state ----
  schedDate: Date = new Date();
  schedHours: number[] = [6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,0,1,2,3,4,5];
  schedStartHour = 6;
  hourWidth = 72;
  activeSchedTask: ScheduleTask | null = null;
  statusMenu: { type: 'task' | 'sched'; row: any; top: number; left: number } | null = null;
  taskStatuses  = ['new', 'in-progress', 'completed', 'not-performed', 'deferred', 'cancelled'];
  schedStatuses = ['new', 'in-progress', 'completed', 'not-performed', 'deferred', 'cancelled'];
  reasonModal: { row: any; type: 'task' | 'sched'; status: string; reason: string; top: number; left: number } | null = null;


  // ── Completion recording state ────────────────────────────────────────────
  // Shared field type for measurement config
  // mc.fields: one entry per sub-value (e.g. BP, HR, SpO₂, Temp, RR for vital signs)
  orderCompletionModal: {
    task: import('../orders.service').OrderDetailTask;
    ti: number;
    performedAt: string;
    fieldValues: Record<string, string>;
    note: string;
    mc: { fields: { key: string; label: string; placeholder: string; unit?: string }[] } | null;
  } | null = null;
  occCompletionModal: {
    occ: import('../orders.service').TaskOccurrence;
    oi: number;
    performedAt: string;
    fieldValues: Record<string, string>;
    note: string;
    mc: { fields: { key: string; label: string; placeholder: string; unit?: string }[] } | null;
  } | null = null;
  taskRowCompletionModal: {
    row: import('../orders.service').TaskRow;
    performedAt: string;
    fieldValues: Record<string, string>;
    note: string;
    mc: { fields: { key: string; label: string; placeholder: string; unit?: string }[] } | null;
  } | null = null;
  schedCompletionModal: {
    task: import('../orders.service').ScheduleTask;
    performedAt: string;
    fieldValues: Record<string, string>;
    note: string;
    mc: { fields: { key: string; label: string; placeholder: string; unit?: string }[] } | null;
  } | null = null;
  // Schedule exec panel inline fields
  schedCompletionNote        = '';
  schedCompletionMeasurement = '';
  /** Units shown (empty = all). */
  selectedUnitIds: Set<string> = new Set();
  /** Patient filter PIDs (empty set = all). */
  selectedPatientPids: Set<string> = new Set();
  unitDropdownOpen = false;
  patientDropdownOpen = false;
  expandedPatients: Record<string, boolean> = {
    'P-8801': true,
    'P-8802': true,
    'P-8803': true,
    'P-8804': true,
    'P-8805': true,
    'P-8806': true,
  };

  get selectedUnitsLabel(): string {
    if (this.selectedUnitIds.size === 0) return 'All units';
    return [...this.selectedUnitIds].join(', ');
  }

  clearSchedFilters(): void {
    this.selectedUnitIds = new Set();
    this.selectedPatientPids = new Set();
  }

  get selectedPatientsLabel(): string {
    if (this.selectedPatientPids.size === 0) return 'All patients';
    const names = this.schedPatients
      .filter(p => this.selectedPatientPids.has(p.pid))
      .map(p => p.name.split(' ')[0]);
    return names.join(', ');
  }

  isPatientSelected(pid: string): boolean {
    return this.selectedPatientPids.size === 0 || this.selectedPatientPids.has(pid);
  }

  togglePatientFilter(pid: string): void {
    if (this.selectedPatientPids.size === 0) {
      this.selectedPatientPids = new Set(this.schedPatients.map(p => p.pid).filter(p => p !== pid));
    } else {
      const next = new Set(this.selectedPatientPids);
      if (next.has(pid)) {
        next.delete(pid);
        if (next.size === 0) { this.selectedPatientPids = new Set(); return; }
      } else {
        next.add(pid);
        if (next.size === this.schedPatients.length) { this.selectedPatientPids = new Set(); return; }
      }
      this.selectedPatientPids = next;
    }
  }

  get allSchedUnits(): string[] {
    const units = this.schedPatients.map(p => p.unit ?? '').filter(u => u);
    return [...new Set(units)];
  }

  get visibleSchedUnits(): string[] {
    if (this.selectedUnitIds.size === 0) return this.allSchedUnits;
    return this.allSchedUnits.filter(u => this.selectedUnitIds.has(u));
  }

  isUnitSelected(unit: string): boolean {
    return this.selectedUnitIds.size === 0 || this.selectedUnitIds.has(unit);
  }

  toggleUnitFilter(unit: string): void {
    // Start from all-selected implicit state
    if (this.selectedUnitIds.size === 0) {
      // Deselect only this one unit (show all others)
      this.selectedUnitIds = new Set(this.allSchedUnits.filter(u => u !== unit));
    } else {
      const next = new Set(this.selectedUnitIds);
      if (next.has(unit)) {
        next.delete(unit);
        // If none left, go back to "all"
        if (next.size === 0) { this.selectedUnitIds = new Set(); return; }
      } else {
        next.add(unit);
        // If all selected again, go back to implicit "all"
        if (next.size === this.allSchedUnits.length) { this.selectedUnitIds = new Set(); return; }
      }
      this.selectedUnitIds = next;
    }
  }

  getUnitPatients(unit: string): SchedulePatient[] {
    return this.displayVisibleSchedPatients.filter(p => p.unit === unit);
  }

  togglePatientGroup(pid: string): void {
    this.expandedPatients[pid] = !(this.expandedPatients[pid] ?? true);
  }

  ngOnChanges(): void {
    if (this.patientFilter) {
      this.expandedPatients[this.patientFilter.pid] = true;
    }
  }

  // ── Filtered / display getters ────────────────────────────────────────────────
  // Use 'Margaret Collins' rows as the mock base for any single-patient view, remapping name/pid.

  get orders():        OrderRow[]       { return this.ordersService.caOrders(); }
  get taskRows():      TaskRow[]        { return this.ordersService.caTaskRows(); }
  get schedPatients(): SchedulePatient[]{ return this.ordersService.caSchedPatients(); }
  get schedTasks():    ScheduleTask[]   { return this.ordersService.caSchedTasks(); }

  get displayOrders(): OrderRow[] {
    let base = !this.patientFilter
      ? [...this.orders]
      : this.orders
          .filter(o => o.patient === 'Margaret Collins' || o.pid === this.patientFilter!.pid)
          .map(o => o.patient === 'Margaret Collins'
            ? { ...o, patient: this.patientFilter!.name, pid: this.patientFilter!.pid }
            : o);

    // ASSUMPTION: 'Assigned to me' = assignedTo is Dr. Sabine Keller (mock: o5, o10, o16).
    // ASSUMPTION: 'Assigned by me' = createdBy is Dr. Sabine Keller (mock: o3, o8, o15).
    // ASSUMPTION: 'Due today' uses prototype context date 15.5.2026.
    if (this.filterAssignedToMe)    base = base.filter(o => o.assignedTo?.includes('Keller'));
    if (this.filterAssignedByMe)    base = base.filter(o => o.createdBy?.includes('Keller'));
    if (this.filterDueToday)        base = base.filter(o => o.deadline?.trim().startsWith('15.5.2026'));
    if (this.filterOrderTypes.size) base = base.filter(o => this.filterOrderTypes.has(o.orderType));

    const col = this.orderSortCol as keyof OrderRow;
    const dir = this.orderSortDir === 'asc' ? 1 : -1;
    const sortFn = (a: OrderRow, b: OrderRow) =>
      String(a[col] ?? '').localeCompare(String(b[col] ?? '')) * dir;

    const crit   = base.filter(r => r.severity === 'critical').sort(sortFn);
    const normal = base.filter(r => r.severity !== 'critical').sort(sortFn);
    return [...crit, ...normal];
  }

  get displayTaskRows(): TaskRow[] {
    let base = !this.patientFilter
      ? [...this.taskRows]
      : this.taskRows
          .filter(t => t.patient === 'Margaret Collins' || t.pid === this.patientFilter!.pid)
          .map(t => t.patient === 'Margaret Collins'
            ? { ...t, patient: this.patientFilter!.name, pid: this.patientFilter!.pid }
            : t);

    // ASSUMPTION: 'Assigned to me' = nurse field includes 'Keller' (Dr. Sabine Keller, mock logged-in user).
    // ASSUMPTION: 'Assigned by me' = assignedBy field includes 'Keller'.
    // ASSUMPTION: 'Due today' matches tasks whose assigned date starts with '15.5.2026'.
    if (this.filterAssignedToMe) base = base.filter(t => t.nurse?.includes('Keller'));
    if (this.filterAssignedByMe) base = base.filter(t => t.assignedBy?.includes('Keller'));
    if (this.filterDueToday)     base = base.filter(t => t.assigned?.trim().startsWith('15.5.2026'));

    const crit   = base.filter(t => t.severity === 'critical');
    const normal = base.filter(t => t.severity !== 'critical');
    const sorted = [...crit, ...normal];
    if (this.overdueFirst) {
      sorted.sort((a, b) => {
        const aOver = this.isTaskOverdue(a) ? 0 : 1;
        const bOver = this.isTaskOverdue(b) ? 0 : 1;
        return aOver - bOver;
      });
    }
    return sorted;
  }

  get displaySchedTasks(): ScheduleTask[] {
    if (!this.patientFilter) return this.schedTasks;
    return this.schedTasks
      .filter(t => t.patient === 'Margaret Collins' || t.pid === this.patientFilter!.pid)
      .map(t => t.patient === 'Margaret Collins'
        ? { ...t, patient: this.patientFilter!.name, pid: this.patientFilter!.pid }
        : t);
  }

  get displayVisibleSchedPatients(): SchedulePatient[] {
    if (this.patientFilter) {
      return [{ name: this.patientFilter.name, pid: this.patientFilter.pid, hasIfNeeded: true, severity: undefined }];
    }
    let patients = this.schedPatients;
    if (this.selectedPatientPids.size > 0) {
      patients = patients.filter(p => this.selectedPatientPids.has(p.pid));
    }
    return patients;
  }

  getPatientNotes(pid: string): string {
    return this.schedPatients.find(p => p.pid === pid)?.notes ?? '';
  }

  getPatientNotesMain(pid: string): string {
    const notes = this.getPatientNotes(pid);
    const parenIdx = notes.lastIndexOf('(');
    return parenIdx > 0 ? notes.slice(0, parenIdx).trimEnd() : notes;
  }

  getPatientNotesQualifier(pid: string): string {
    const notes = this.getPatientNotes(pid);
    const match = notes.match(/\(([^)]+)\)\s*$/);
    return match ? match[1] : '';
  }

  getPatientSchedTasks(pid: string): ScheduleTask[] {
    return this.displaySchedTasks.filter(t => t.pid === pid && !t.ifNeeded);
  }

  getPatientIfNeededTasks(pid: string): ScheduleTask[] {
    return this.displaySchedTasks.filter(t => t.pid === pid && t.ifNeeded === true);
  }

  /** Groups patient tasks by name for the Figma v2 schedule grid rows. */
  getSchedTaskGroupRows(pid: string): { taskName: string; source: string; occurrences: ScheduleTask[] }[] {
    const tasks = this.getPatientSchedTasks(pid);
    const map = new Map<string, { taskName: string; source: string; occurrences: ScheduleTask[] }>();
    for (const t of tasks) {
      if (!map.has(t.task)) map.set(t.task, { taskName: t.task, source: t.source, occurrences: [] });
      map.get(t.task)!.occurrences.push(t);
    }
    return Array.from(map.values());
  }

  hasOverdueOccurrence(occurrences: ScheduleTask[]): boolean {
    return occurrences.some(occ => this.isSchedOccOverdue(occ));
  }

  /** Returns the pixel offset for the now-line in the 24-column grid (60px/hour, starting 06:00). */
  nowLinePx24(): string {
    const now = new Date();
    const colH = (now.getHours() - 6 + 24) % 24;
    return (colH * 60 + (now.getMinutes() / 60) * 60) + 'px';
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

  // schedView removed — always unit accordion

  openExecPanel(task: ScheduleTask): void { this.activeSchedTask = { ...task }; }
  closeExecPanel(): void { this.activeSchedTask = null; }

  openStatusMenu(e: MouseEvent, type: 'task' | 'sched', row: any): void {
    e.stopPropagation();
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const ddHeight = type === 'sched' ? 260 : 260;
    const top = rect.bottom + 4 + ddHeight > window.innerHeight
      ? rect.top - ddHeight - 4
      : rect.bottom + 4;
    this.statusMenu = { type, row, top, left: rect.left };
  }
  closeStatusMenu(): void { this.statusMenu = null; }
  selectStatus(status: string): void {
    if (!this.statusMenu) return;
    const needsReason = ['cancelled', 'deferred', 'not-performed'].includes(status);
    if (needsReason) {
      const { type, row } = this.statusMenu;
      const titleMap: Record<string, string> = {
        'cancelled': 'Reason for cancellation',
        'deferred': 'Reason for deferral',
        'not-performed': 'Reason not performed',
      };
      const placeholderMap: Record<string, string> = {
        'cancelled': 'Why is this task cancelled?',
        'deferred': 'Why is this task deferred?',
        'not-performed': 'Why was this task not performed?',
      };
      this.statusMenu = null;
      this.openReasonModal(titleMap[status] ?? 'Reason', placeholderMap[status] ?? 'Enter reason…', (reason) => {
        if (type === 'sched') {
          this.ordersService.updateSchedTaskStatus(row.id, status as ScheduleTask['status']);
        } else {
          row.status = status;
        }
        row.comment = reason;
      });
      return;
    }
    if (status === 'completed' && this.statusMenu.type === 'task') {
      const row = this.statusMenu.row as import('../orders.service').TaskRow;
      this.statusMenu = null;
      const mc = this.taskMeasurementConfig(row.task);
      const fieldValues: Record<string, string> = {};
      if (mc) mc.fields.forEach(f => fieldValues[f.key] = '');
      this.taskRowCompletionModal = { row, performedAt: this.nowTimeString(), fieldValues, note: '', mc };
      this.activeCompletionModalRef = this.modalService.open(this.taskRowCompletionTpl, { centered: true });
      this.activeCompletionModalRef.dismissed.subscribe(() => { this.taskRowCompletionModal = null; this.activeCompletionModalRef = null; });
      return;
    }
    if (status === 'completed' && this.statusMenu.type === 'sched') {
      const task = this.statusMenu.row as import('../orders.service').ScheduleTask;
      this.statusMenu = null;
      const mc = this.taskMeasurementConfig(task.task);
      const fieldValues: Record<string, string> = {};
      if (mc) mc.fields.forEach(f => fieldValues[f.key] = '');
      this.schedCompletionModal = { task, performedAt: this.nowTimeString(), fieldValues, note: '', mc };
      this.activeCompletionModalRef = this.modalService.open(this.schedCompletionTpl, { centered: true });
      this.activeCompletionModalRef.dismissed.subscribe(() => { this.schedCompletionModal = null; this.activeCompletionModalRef = null; });
      return;
    }
    if (this.statusMenu.type === 'sched') {
      this.ordersService.updateSchedTaskStatus(this.statusMenu.row.id, status as ScheduleTask['status']);
    } else {
      this.statusMenu.row.status = status;
    }
    this.statusMenu = null;
  }

  reasonModalTitle(): string {
    if (!this.reasonModal) return '';
    const titles: Record<string, string> = {
      'cancelled': 'Reason for cancellation',
      'deferred': 'Reason for deferral',
      'not-performed': 'Reason not performed',
    };
    return titles[this.reasonModal.status] ?? 'Reason';
  }
  saveReason(): void {
    if (!this.reasonModal) return;
    const { row, type, status } = this.reasonModal;
    if (type === 'sched') {
      this.ordersService.updateSchedTaskStatus(row.id, status as ScheduleTask['status']);
    } else {
      row.status = status;
    }
    row.comment = this.reasonModal.reason;
    this.reasonModal = null;
  }
  cancelReason(): void { this.reasonModal = null; }

  /** Returns the left-offset (px) for an if-needed performance icon on the schedule grid.
   *  Each column is 60px wide; grid starts at hour 6. */
  ifNeededIconLeft(hour: number, minute: number): number {
    const colIdx = (hour - 6 + 24) % 24;
    return colIdx * 60 + (minute / 60) * 60 + 30;
  }

  openIfNeededRecord(task: ScheduleTask): void {
    const mc = this.taskMeasurementConfig(task.task);
    const fieldValues: Record<string, string> = {};
    if (mc) mc.fields.forEach(f => fieldValues[f.key] = '');
    this.schedCompletionModal = { task, performedAt: this.nowTimeString(), fieldValues, note: '', mc };
    this.activeCompletionModalRef = this.modalService.open(this.schedCompletionTpl, { centered: true });
    this.activeCompletionModalRef.dismissed.subscribe(() => { this.schedCompletionModal = null; this.activeCompletionModalRef = null; });
  }

  // ── Order detail panel ────────────────────────────────────────────────────
  selectedOrder:       OrderRow   | null = null;
  selectedOrderDetail: OrderDetail | null = null;

  // ── Task row detail panel ────────────────────────────────────────────────
  selectedTaskRow:              TaskRow | null = null;
  taskCommentSaved              = false;
  expandedOccurrenceIdx:        number | null  = null;
  savedOccurrenceCommentIdx:    number | null  = null;
  taskExpandedNextOccIdx:       number | null  = null;
  taskExpandedPerfOccIdx:       number | null  = null;
  taskPerfOccCollapsed                         = true;
  taskOccStatusCommentSavedMap: Record<number, boolean> = {};

  openTaskDetailByName(pid: string, taskName: string): void {
    const task = this.taskRows.find(t => t.pid === pid && t.task === taskName);
    if (task) this.openTaskDetail(task);
  }

  openTaskDetail(task: TaskRow): void {
    this.selectedTaskRow              = task;
    this.taskCommentSaved             = false;
    this.expandedOccurrenceIdx        = null;
    this.savedOccurrenceCommentIdx    = null;
    this.taskExpandedNextOccIdx       = null;
    this.taskExpandedPerfOccIdx       = null;
    this.taskPerfOccCollapsed         = true;
    this.taskOccStatusCommentSavedMap = {};
    this.occCompletionModal           = null;
  }

  closeTaskDetail(): void {
    this.selectedTaskRow              = null;
    this.taskCommentSaved             = false;
    this.expandedOccurrenceIdx        = null;
    this.savedOccurrenceCommentIdx    = null;
    this.taskExpandedNextOccIdx       = null;
    this.taskExpandedPerfOccIdx       = null;
    this.taskPerfOccCollapsed         = true;
    this.taskOccStatusCommentSavedMap = {};
    this.occCompletionModal           = null;
  }

  upcomingOccurrences(task: TaskRow): TaskOccurrence[] {
    return (task.occurrences ?? []).filter(o => o.status === 'new');
  }

  performedOccurrences(task: TaskRow): TaskOccurrence[] {
    const parseDDMMYYYY = (s: string): number => {
      // Parses "DD.MM.YYYY HH:MM" → timestamp for sorting
      const [datePart, timePart = '00:00'] = (s ?? '').split(' ');
      const [d, m, y] = datePart.split('.').map(Number);
      const [h, min]  = timePart.split(':').map(Number);
      return new Date(y, m - 1, d, h, min).getTime();
    };
    return (task.occurrences ?? [])
      .filter(o => o.status !== 'new')
      .slice()
      .sort((a, b) => parseDDMMYYYY(b.performedAt ?? b.scheduledAt) - parseDDMMYYYY(a.performedAt ?? a.scheduledAt));
  }

  onOccStatusChange(idx: number): void {
    this.taskOccStatusCommentSavedMap[idx] = false;
  }

  saveOccStatusComment(idx: number): void {
    this.taskOccStatusCommentSavedMap[idx] = true;
  }

  setTaskRowStatus(task: TaskRow, status: TaskRow['status']): void {
    task.status           = status;
    this.taskCommentSaved = false;
  }

  occurrenceRecordedCount(task: TaskRow): number {
    return (task.occurrences ?? []).filter(o => o.status !== 'new').length;
  }

  /** Parse "DD.MM.YYYY HH:MM" into a Date object */
  private parseOccurrenceDate(scheduledAt: string): Date {
    const [datePart, timePart = '00:00'] = scheduledAt.split(' ');
    const [day, month, year] = datePart.split('.').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    return new Date(year, month - 1, day, hour, minute);
  }

  /** True if the occurrence is scheduled strictly after end of today */
  isOccurrenceFuture(occ: { scheduledAt: string }): boolean {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return this.parseOccurrenceDate(occ.scheduledAt) > endOfToday;
  }

  statusCommentSavedMap: Record<number, boolean> = {};
  performedTasksCollapsed = false;
  expandedPerformedIdx: number | null = null;

  nextTasks(tasks: import('../orders.service').OrderDetailTask[]): import('../orders.service').OrderDetailTask[] {
    return tasks.filter(t => t.status === 'new' || t.status === 'in-progress' || t.status === 'overdue');
  }

  performedTasks(tasks: import('../orders.service').OrderDetailTask[]): import('../orders.service').OrderDetailTask[] {
    return tasks.filter(t => t.status === 'completed' || t.status === 'cancelled' || t.status === 'not-performed' || t.status === 'deferred');
  }

  onTaskStatusChange(ti: number): void {
    delete this.statusCommentSavedMap[ti];
    if (this.selectedOrder && this.selectedOrderDetail) {
      this.ordersService.syncOrderStatus(this.selectedOrder.id, this.selectedOrderDetail);
      const updated = this.ordersService.caOrders().find(o => o.id === this.selectedOrder!.id);
      if (updated) this.selectedOrder = updated;
    }
  }

  /** Intercepts order detail task status dropdown change; shows completion modal for 'completed', reason modal for terminal statuses. */
  onOrderTaskStatusChange(event: Event, task: import('../orders.service').OrderDetailTask, ti: number): void {
    const sel = event.target as HTMLSelectElement;
    const newStatus = sel.value as import('../orders.service').OrderDetailTask['status'];
    if (newStatus === 'completed') {
      sel.value = task.status; // revert the dropdown — actual change happens on confirm
      const mc = this.taskMeasurementConfig(task.name);
      const fieldValues: Record<string, string> = {};
      if (mc) mc.fields.forEach(f => fieldValues[f.key] = '');
      this.orderCompletionModal = { task, ti, performedAt: this.nowTimeString(), fieldValues, note: '', mc };
      this.activeCompletionModalRef = this.modalService.open(this.orderCompletionTpl, { centered: true });
      this.activeCompletionModalRef.dismissed.subscribe(() => { this.orderCompletionModal = null; this.activeCompletionModalRef = null; });
      return;
    }
    if (newStatus === 'not-performed' || newStatus === 'deferred' || newStatus === 'cancelled') {
      sel.value = task.status; // revert until reason confirmed
      const labels: Record<string, { title: string; ph: string }> = {
        'not-performed': { title: 'Reason not performed',   ph: 'Why was this task not performed?' },
        'deferred':      { title: 'Reason for deferral',    ph: 'Why was this task deferred?' },
        'cancelled':     { title: 'Reason for cancellation', ph: 'Why was this task cancelled?' },
      };
      const { title, ph } = labels[newStatus];
      this.openReasonModal(title, ph, (reason) => {
        task.status  = newStatus;
        task.comment = reason;
        this.statusCommentSavedMap[ti] = true;
        this.onTaskStatusChange(ti);
      });
      return;
    }
    task.status = newStatus;
    this.onTaskStatusChange(ti);
  }

  confirmOrderTaskCompletion(): void {
    if (!this.orderCompletionModal) return;
    const { task, ti, performedAt, fieldValues, note, mc } = this.orderCompletionModal;
    task.status = 'completed';
    task.performedAt = this.buildPerformedAt(performedAt);
    const meas = this.serializeMeasurement(mc, fieldValues);
    if (meas) task.measurement    = meas;
    if (note) task.completionNote = note;
    this.activeCompletionModalRef?.close();
    this.activeCompletionModalRef = null;
    this.orderCompletionModal = null;
    this.onTaskStatusChange(ti);
  }

  cancelOrderCompletionModal(): void {
    this.activeCompletionModalRef?.dismiss();
    this.activeCompletionModalRef = null;
    this.orderCompletionModal = null;
  }

  saveStatusComment(ti: number): void {
    this.statusCommentSavedMap[ti] = true;
  }

  /** Intercepts task panel occurrence status dropdown change; shows completion modal for 'completed', reason modal for terminal statuses. */
  onOccStatusSelectChange(event: Event, occ: import('../orders.service').TaskOccurrence, oi: number): void {
    const sel = event.target as HTMLSelectElement;
    const newStatus = sel.value as import('../orders.service').TaskOccurrence['status'];
    if (newStatus === 'completed') {
      sel.value = occ.status; // revert
      const mc = this.taskMeasurementConfig(this.selectedTaskRow?.task ?? '');
      const fieldValues: Record<string, string> = {};
      if (mc) mc.fields.forEach(f => fieldValues[f.key] = '');
      this.occCompletionModal = { occ, oi, performedAt: this.nowTimeString(), fieldValues, note: '', mc };
      this.activeCompletionModalRef = this.modalService.open(this.occCompletionTpl, { centered: true });
      this.activeCompletionModalRef.dismissed.subscribe(() => { this.occCompletionModal = null; this.activeCompletionModalRef = null; });
      return;
    }
    if (newStatus === 'not-performed' || newStatus === 'deferred' || newStatus === 'cancelled') {
      sel.value = occ.status; // revert until reason confirmed
      const labels: Record<string, { title: string; ph: string }> = {
        'not-performed': { title: 'Reason not performed',   ph: 'Why was this not performed?' },
        'deferred':      { title: 'Reason for deferral',    ph: 'Why was this deferred?' },
        'cancelled':     { title: 'Reason for cancellation', ph: 'Why was this cancelled?' },
      };
      const { title, ph } = labels[newStatus];
      this.openReasonModal(title, ph, (reason) => {
        occ.status  = newStatus;
        occ.comment = reason;
        this.taskOccStatusCommentSavedMap[oi] = true;
        this.onOccStatusChange(oi);
      });
      return;
    }
    occ.status = newStatus;
    this.onOccStatusChange(oi);
  }

  confirmOccCompletion(): void {
    if (!this.occCompletionModal) return;
    const { occ, oi, performedAt, fieldValues, note, mc } = this.occCompletionModal;
    occ.status = 'completed';
    occ.performedAt = this.buildPerformedAt(performedAt);
    const meas = this.serializeMeasurement(mc, fieldValues);
    if (meas) occ.measurement    = meas;
    if (note) occ.completionNote = note;
    this.activeCompletionModalRef?.close();
    this.activeCompletionModalRef = null;
    this.occCompletionModal = null;
    this.onOccStatusChange(oi);
  }

  cancelOccCompletionModal(): void {
    this.activeCompletionModalRef?.dismiss();
    this.activeCompletionModalRef = null;
    this.occCompletionModal = null;
  }

  confirmTaskRowCompletion(): void {
    if (!this.taskRowCompletionModal) return;
    const { row, performedAt, fieldValues, note, mc } = this.taskRowCompletionModal;
    const builtAt = this.buildPerformedAt(performedAt);
    const meas    = this.serializeMeasurement(mc, fieldValues);
    const update  = { performedAt: builtAt, ...(meas ? { measurement: meas } : {}), ...(note ? { completionNote: note } : {}) };
    const fresh   = this.ordersService.completeTaskRow(row.pid, row.task, update);
    if (fresh && this.selectedTaskRow?.pid === row.pid && this.selectedTaskRow?.task === row.task) {
      this.selectedTaskRow = fresh;
      // Auto-expand performed occurrences section so user sees the result immediately
      this.taskPerfOccCollapsed   = false;
      this.taskExpandedPerfOccIdx = 0;
    }
    this.activeCompletionModalRef?.close();
    this.activeCompletionModalRef = null;
    this.taskRowCompletionModal   = null;
  }

  cancelTaskRowCompletionModal(): void {
    this.activeCompletionModalRef?.dismiss();
    this.activeCompletionModalRef = null;
    this.taskRowCompletionModal = null;
  }

  confirmSchedCompletion(): void {
    if (!this.schedCompletionModal) return;
    const { task, performedAt, fieldValues, note, mc } = this.schedCompletionModal;
    const builtAt = this.buildPerformedAt(performedAt);
    const [perfH, perfM] = performedAt.split(':').map(Number);
    const extra: Partial<import('../orders.service').ScheduleTask> = {
      performedAt: builtAt,
      performances: [...(task.performances ?? []), { hour: perfH, minute: perfM }],
    };
    const meas = this.serializeMeasurement(mc, fieldValues);
    if (meas) extra.measurement    = meas;
    if (note) extra.completionNote = note;
    this.ordersService.updateSchedTaskStatus(task.id, 'completed', extra);
    Object.assign(task, { status: 'completed', ...extra });

    // Sync the corresponding TaskRow occurrence so the Tasks tab detail panel stays in sync
    const occUpdate: Partial<import('../orders.service').TaskOccurrence> = {
      status: 'completed',
      performedAt: builtAt,
      ...(meas ? { measurement: meas }       : {}),
      ...(note ? { completionNote: note }     : {}),
    };
    const updatedRow = this.ordersService.syncTaskOccurrenceFromSched(
      task.pid, task.task, task.hour, task.minute, !!task.ifNeeded, occUpdate
    );
    // Re-point selectedTaskRow to the fresh signal object to avoid stale reference
    if (updatedRow && this.selectedTaskRow?.pid === task.pid && this.selectedTaskRow?.task === task.task) {
      this.selectedTaskRow = updatedRow;
      // Auto-expand performed occurrences section so user sees the result immediately
      this.taskPerfOccCollapsed   = false;
      this.taskExpandedPerfOccIdx = 0;
    }
    this.refreshSelectedTaskRow();

    this.activeCompletionModalRef?.close();
    this.activeCompletionModalRef = null;
    this.schedCompletionModal = null;
  }

  cancelSchedCompletionModal(): void {
    this.activeCompletionModalRef?.dismiss();
    this.activeCompletionModalRef = null;
    this.schedCompletionModal = null;
  }

  /** Re-reads selectedTaskRow from the signal to avoid stale references after any mutation. */
  private refreshSelectedTaskRow(): void {
    if (!this.selectedTaskRow) return;
    const pid  = this.selectedTaskRow.pid;
    const task = this.selectedTaskRow.task;
    const fresh = this.taskRows.find(t => t.pid === pid && t.task === task);
    if (fresh) this.selectedTaskRow = fresh;
  }

  /**
   * Returns measurement config for a task name — structured as named sub-fields.
   * Returns null for tasks that do not require any measurement entry.
   */
  taskMeasurementConfig(name: string): { fields: { key: string; label: string; placeholder: string; unit?: string }[] } | null {
    const n = name.toLowerCase();
    // Vital signs bundle — separate field per parameter
    if (/vital sign|blood pressure|\bbp\b|spo[₂2]|temperature|\btemp\b|resp.*rate|heart rate|\bhr\b|oxygen sat/.test(n))
      return { fields: [
        { key: 'bp',   label: 'BP',   placeholder: '118/76', unit: 'mmHg' },
        { key: 'hr',   label: 'HR',   placeholder: '72',     unit: 'bpm'  },
        { key: 'spo2', label: 'SpO₂', placeholder: '98',     unit: '%'    },
        { key: 'temp', label: 'Temp', placeholder: '36.6',   unit: '°C'   },
        { key: 'rr',   label: 'RR',   placeholder: '16',     unit: '/min' },
      ] };
    if (/glucose|blood sugar/.test(n))
      return { fields: [{ key: 'glucose', label: 'Blood glucose', placeholder: '6.2', unit: 'mmol/L' }] };
    if (/administer.*iv|\biv\b.*nacl|\biv\b.*hartmann|\biv\b.*glucose|oral rehydration|\binfus|administer.*ml/.test(n))
      return { fields: [{ key: 'volume', label: 'Volume administered', placeholder: '500', unit: 'ml' }] };
    if (/\bspo[₂2]\b|\boxygen\b|nebuli|peak flow/.test(n))
      return { fields: [{ key: 'spo2', label: 'SpO₂ / result', placeholder: '96', unit: '%' }] };
    if (/electrolyt|creatinine|\burea\b|\bsample\b|\blab\b|haemoglobin|specimen/.test(n))
      return { fields: [{ key: 'result', label: 'Specimen / result', placeholder: 'e.g. Sample sent · Na 138 mmol/L' }] };
    if (/pain.*nrs|nrs.*pain|pain assess|\bvas score/.test(n))
      return { fields: [{ key: 'nrs', label: 'Pain score (NRS)', placeholder: '0–10', unit: '/ 10' }] };
    if (/wound|drain|dressing/.test(n))
      return { fields: [{ key: 'findings', label: 'Findings', placeholder: 'e.g. Wound clean, 15 ml serous drainage' }] };
    if (/\bweight\b|\bbmi\b/.test(n))
      return { fields: [{ key: 'weight', label: 'Weight', placeholder: '72.5', unit: 'kg' }] };
    return null;
  }

  /** Returns current time as HH:MM string for default time picker value. */
  private nowTimeString(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  /** Combines today's date with a HH:MM string into 'DD.MM.YYYY HH:MM'. */
  private buildPerformedAt(time: string): string {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    return `${d}.${m}.${y} ${time}`;
  }

  /** Serialises fieldValues into a compact measurement string for storage. */
  private serializeMeasurement(
    mc: { fields: { key: string; label: string; unit?: string }[] } | null,
    values: Record<string, string>
  ): string {
    if (!mc) return '';
    return mc.fields
      .filter(f => values[f.key]?.trim())
      .map(f => `${f.label}: ${values[f.key].trim()}${f.unit ? '\u202f' + f.unit : ''}`)
      .join(' · ');
  }

  openOrderDetail(order: OrderRow): void {
    this.selectedOrder             = order;
    this.selectedOrderDetail       = this.ordersService.getOrderDetail(order);
    this.expandedTaskIdx           = null;
    this.savedCommentTaskIdx       = null;
    this.statusCommentSavedMap     = {};
    this.orderCompletionModal      = null;
    this.performedTasksCollapsed   = false;
    this.expandedPerformedIdx      = null;
    this.actionsMenuOpen           = false;
    this.cancelConfirmOpen         = false;
  }

  closeOrderDetail(): void {
    this.selectedOrder             = null;
    this.selectedOrderDetail       = null;
    this.expandedTaskIdx           = null;
    this.savedCommentTaskIdx       = null;
    this.statusCommentSavedMap     = {};
    this.orderCompletionModal      = null;
    this.performedTasksCollapsed   = false;
    this.expandedPerformedIdx      = null;
    this.actionsMenuOpen           = false;
    this.cancelConfirmOpen         = false;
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

  openNewOrder(): void {
    const ref = this.modalService.open(CreateOrderModal, {
      size: 'xl',
      scrollable: true,
      centered: true,
    });
    ref.componentInstance.editMode = false;
    ref.componentInstance.patient = this.patientFilter
      ? { name: this.patientFilter.name, pid: this.patientFilter.pid }
      : null;
    ref.closed.subscribe((result: CreatedOrder) => {
      const patient = this.patientFilter
        ? { name: this.patientFilter.name, pid: this.patientFilter.pid }
        : { name: 'Ursula Meier', pid: 'P-0001' };
      this.ordersService.addOrder(result, patient);
      this.activeTab = 'orders';
      this.toastService.show({
        type: 'success',
        text: `Order "${result.name}" created successfully.`,
      });
    });
  }

  openOverdueModal(): void {
    this.goToOverdueTasks();
  }

  goToOverdueTasks(): void {
    this.activeTab = 'tasks';
    this.overdueFirst = true;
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

  setDetailTaskStatus(task: import('../orders.service').OrderDetailTask, status: 'new' | 'in-progress' | 'completed' | 'overdue' | 'not-performed' | 'deferred' | 'cancelled'): void {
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
    if (newStatus === 'not-performed') {
      const task = this.activeSchedTask;
      this.openReasonModal('Reason not performed', 'Why was this task not performed?', (reason) => {
        this.ordersService.updateSchedTaskStatus(task.id, 'not-performed');
        task.comment                 = reason;
        this.schedCompletionNote        = '';
        this.schedCompletionMeasurement = '';
        this.closeExecPanel();
      });
      return;
    }
    this.ordersService.updateSchedTaskStatus(this.activeSchedTask.id, newStatus);
    this.schedCompletionNote        = '';
    this.schedCompletionMeasurement = '';
    this.closeExecPanel();
  }

  schedStatusLabel(status: string): string {
    return ({ completed:'Completed', 'not-performed':'Not performed', overdue:'Overdue',
              'new':'New', 'in-progress':'In progress', 'cancelled':'Cancelled', 'deferred':'Deferred' } as Record<string,string>)[status] ?? status;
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
    { key: 'deadline',   label: 'Due time' },
    { key: 'unit',       label: 'Executing unit' },
    { key: 'assignedTo', label: 'Assigned to' },
    { key: 'createdBy',  label: 'Created by' },
  ];

  visibleColumns: Record<string, boolean> = {
    created:    true,
    patient:    true,
    orderType:  false,
    orderName:  true,
    tasks:      true,
    status:     true,
    deadline:   false,
    unit:       true,
    assignedTo: true,
    createdBy:  true,
  };

  orderSortCol = 'deadline';
  orderSortDir: 'asc' | 'desc' = 'asc';

  sortOrdersBy(col: string) {
    if (this.orderSortCol === col) {
      this.orderSortDir = this.orderSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.orderSortCol = col;
      this.orderSortDir = 'asc';
    }
  }

  toggleColumn(key: string) {
    this.visibleColumns[key] = !this.visibleColumns[key];
  }

  statusBadgeColor(status: string): string {
    const map: Record<string, string> = {
      'new': 'orange',
      'in-progress': 'blue',
      'completed': 'green',
      'cancelled': 'red',
      'not-performed': 'red',
      'deferred': 'yellow',
    };
    return map[status] ?? 'gray';
  }

  schedStatusBadgeColor(status: string): SpineSemanticColors {
    const map: Record<string, SpineSemanticColors> = {
      'completed': 'green',
      'not-performed': 'red',
      'overdue': 'red',
      'new': 'orange',
      'in-progress': 'blue',
      'cancelled': 'red',
      'deferred': 'yellow',
    };
    return map[status] ?? 'gray';
  }

  statusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      'new': 'ca-badge-new', 'in-progress': 'ca-badge-inprogress',
      'completed': 'ca-badge-completed', 'cancelled': 'ca-badge-cancelled',
      'not-performed': 'ca-badge-cancelled', 'deferred': 'ca-badge-pending',
    };
    return map[status] ?? '';
  }

  /** Returns a trusted SVG icon for the given order/task status (Figma FilledStatus component). */
  statusIcon(status: string): SafeHtml {
    const icons: Record<string, string> = {
      'new':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="6.5" stroke="#f89a2e" stroke-width="1.5"/></svg>`,
      'in-progress':
        `<svg width="16" height="16" viewBox="9 7 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.9993 20.125C12.622 20.125 9.87427 17.3773 9.87427 14C9.87427 10.6227 12.6219 7.875 15.9993 7.875C19.3767 7.875 22.1243 10.6227 22.1243 14C22.1243 17.3773 19.3766 20.125 15.9993 20.125Z" fill="white"/><path d="M15.9993 8.75C13.1044 8.75 10.7493 11.1051 10.7493 14C10.7493 16.8949 13.1044 19.25 15.9993 19.25C18.8942 19.25 21.2493 16.8949 21.2493 14C21.2493 11.1051 18.8942 8.75 15.9993 8.75ZM15.9993 7C19.8653 7 22.9993 10.134 22.9993 14C22.9993 17.866 19.8653 21 15.9993 21C12.1333 21 8.99927 17.866 8.99927 14C8.99927 10.134 12.1333 7 15.9993 7Z" fill="#0097FF"/><path d="M15.9993 14.002V7.00195C19.8655 7.00195 22.9993 10.136 22.9993 14.002C23.0008 16.2056 21.9632 18.281 20.1995 19.602L15.9993 14.002Z" fill="#0097FF"/></svg>`,
      'completed':
        `<svg width="16" height="16" viewBox="-1 -1 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="8" fill="#2ebe74"/><path d="M4.5 8.5L6.5 10.5L11.5 5.5" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      'pending':
        `<svg width="16" height="16" viewBox="9 7 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 7C19.866 7 23 10.134 23 14C23 17.866 19.866 21 16 21C12.134 21 9 17.866 9 14C9 10.134 12.134 7 16 7Z" fill="#86888B"/><path d="M18.131 15.506L16.887 14.263V11.125C16.887 10.6418 16.4952 10.25 16.012 10.25C15.5288 10.25 15.137 10.6418 15.137 11.125V14.625C15.1378 14.8519 15.2267 15.0695 15.385 15.232L15.393 15.244L16.893 16.744C17.2349 17.0859 17.7891 17.0859 18.131 16.744C18.4729 16.4021 18.4729 15.8479 18.131 15.506Z" fill="white"/></svg>`,
      'cancelled':
        `<svg width="16" height="16" viewBox="9 7 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 21C12.134 21 9 17.866 9 14C9 10.134 12.134 7 16 7C19.866 7 23 10.134 23 14C23 17.866 19.866 21 16 21Z" fill="#F9423A"/><path d="M13.5251 11.5258C13.8668 11.1841 14.4208 11.1841 14.7625 11.5258L18.4748 15.2381C18.8165 15.579 18.8171 16.1324 18.4762 16.4741C18.4757 16.4746 18.4753 16.475 18.4748 16.4755C18.1331 16.8172 17.5791 16.8172 17.2374 16.4755L13.5251 12.7632C13.1834 12.4215 13.1834 11.8675 13.5251 11.5258Z" fill="white"/><path d="M13.5256 16.4749C13.1839 16.1332 13.1839 15.5792 13.5256 15.2375L17.2379 11.5252C17.5788 11.1835 18.1322 11.1829 18.4739 11.5238C18.4744 11.5243 18.4748 11.5247 18.4753 11.5252C18.817 11.8669 18.817 12.4209 18.4753 12.7626L14.763 16.4749C14.4213 16.8166 13.8673 16.8166 13.5256 16.4749Z" fill="white"/></svg>`,
      'not-performed':
        `<svg width="16" height="16" viewBox="-1 -1 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="8" fill="#86888b"/><path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>`,
      'deferred':
        `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="6.5" stroke="#86888b" stroke-width="1.5" stroke-dasharray="3 2"/></svg>`,
      'overdue':
        `<svg width="16" height="16" viewBox="-1 -1 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="8" fill="#f89a2e"/><path d="M8 4.5V8.5L10.5 11" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    };
    return this.sanitizer.bypassSecurityTrustHtml(icons[status] ?? icons['new']);
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      'new': 'New', 'in-progress': 'In progress', 'completed': 'Completed',
      'cancelled': 'Cancelled',
      'not-performed': 'Not performed', 'deferred': 'Deferred',
    };
    return map[status] ?? status;
  }

  // ── Overdue helpers ────────────────────────────────────────────────────────
  private parseDate(s: string): Date {
    const datePart = s.trim().split(' ')[0];
    const parts = datePart.split('.');
    if (parts.length !== 3) return new Date(0);
    return new Date(+parts[2], +parts[1] - 1, +parts[0]);
  }

  private parseDateTime(s: string): Date {
    const trimmed = s.trim();
    const [datePart, timePart] = trimmed.split(' ');
    const [d, m, y] = datePart.split('.');
    if (timePart) {
      const [hh, mm] = timePart.split(':');
      return new Date(+y, +m - 1, +d, +hh, +mm);
    }
    return new Date(+y, +m - 1, +d);
  }

  taskOverdueLabel(t: TaskRow): string {
    const protoNow = new Date(2026, 4, 15, 9, 0).getTime();
    const dt = this.parseDateTime(t.assigned);
    const diffMs = protoNow - dt.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) {
      return diffHours <= 1 ? 'Overdue (1 hour)' : `Overdue (${diffHours} hours)`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? 'Overdue (1 day)' : `Overdue (${diffDays} days)`;
  }

  orderOverdueLabel(o: OrderRow): string {
    const protoToday = new Date(2026, 4, 15).getTime();
    const d = this.parseDate(o.deadline);
    const diffMs = protoToday - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    return diffDays <= 0 ? 'Due today' : diffDays === 1 ? 'Overdue (1 day)' : `Overdue (${diffDays} days)`;
  }

  isTaskOverdue(t: TaskRow): boolean {
    const d = this.parseDate(t.assigned);
    const today = new Date(2026, 4, 15);
    return d <= today;
  }

  isOrderOverdue(o: OrderRow): boolean {
    const d = this.parseDate(o.deadline);
    const today = new Date(2026, 4, 15);
    return d <= today;
  }

  isSchedOccOverdue(occ: ScheduleTask): boolean {
    if (['completed', 'not-performed', 'cancelled', 'deferred', 'overdue'].includes(occ.status)) return false;
    if (occ.ifNeeded) return false;
    if (!this.isSchedToday()) return false;
    const now = new Date();
    return occ.hour < now.getHours() || (occ.hour === now.getHours() && occ.minute < now.getMinutes());
  }
}
