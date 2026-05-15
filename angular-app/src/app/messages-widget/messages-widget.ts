import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { NgFor, NgIf, LowerCasePipe, SlicePipe } from '@angular/common';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'app-messages-widget',
  standalone: true,
  imports: [NgFor, NgIf, LowerCasePipe, SlicePipe],
  template: `
    <div class="mw-card">

      <!-- Header row -->
      <div class="mw-header">
        <span class="mw-title">{{ view() === 'orders' ? 'Orders assigned to me' : 'Tasks assigned to me' }}</span>
        <div class="mw-header-right">
          <div class="mw-toggle">
            <button class="mw-toggle-btn" [class.mw-toggle-btn--active]="view() === 'orders'" (click)="view.set('orders')">Orders</button>
            <button class="mw-toggle-btn" [class.mw-toggle-btn--active]="view() === 'tasks'"  (click)="view.set('tasks')">Tasks</button>
          </div>

        </div>
      </div>

      <!-- ORDERS VIEW -->
      <ng-container *ngIf="view() === 'orders'">
        <div class="mw-sections">
          <ng-container *ngFor="let section of orderSections(); let si = index">
            <div class="mw-section">
              <button class="mw-group-row" (click)="toggleSection(si)" [attr.aria-expanded]="!collapsed()[si]">
                <span class="mw-chevron" [class.mw-chevron--open]="!collapsed()[si]">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <span class="mw-group-label">{{ section.label }}</span>
                <span class="mw-group-count" [class.mw-group-count--blue]="section.items.length > 0">{{ section.items.length }}</span>
              </button>
              <ng-container *ngIf="!collapsed()[si]">
                <div *ngFor="let order of section.items; let last = last"
                     class="mw-data-row" [class.mw-data-row--last]="last">
                  <div class="mw-td mw-th-patient">
                    <svg *ngIf="order.severity === 'critical'" class="mw-crit" width="12" height="12" viewBox="0 0 14 14" fill="none">
                      <circle cx="7" cy="7" r="7" fill="#E8622A"/>
                      <path d="M7 3.5v4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
                      <circle cx="7" cy="10" r="0.7" fill="#fff"/>
                    </svg>
                    <div class="mw-patient-cell">
                      <span class="mw-patient-name">{{ order.patient }}</span>
                      <span class="mw-patient-pid" *ngIf="orderCols()['pid']">{{ order.pid }}</span>
                    </div>
                  </div>
                  <div class="mw-td mw-th-order" *ngIf="orderCols()['orderName']">
                    <span class="mw-order-name">{{ order.orderName }}</span>
                  </div>
                  <div class="mw-td mw-th-tasks" *ngIf="orderCols()['tasksStatus']">
                    <span class="mw-tasks-badge">{{ order.tasksStatus }}</span>
                  </div>
                </div>
              </ng-container>
            </div>
          </ng-container>
        </div>
      </ng-container>

      <!-- TASKS VIEW -->
      <ng-container *ngIf="view() === 'tasks'">
        <div class="mw-sections">
          <ng-container *ngFor="let section of taskSections(); let si = index">
            <div class="mw-section">
              <button class="mw-group-row" (click)="toggleSection(si)" [attr.aria-expanded]="!collapsed()[si]">
                <span class="mw-chevron" [class.mw-chevron--open]="!collapsed()[si]">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <span class="mw-group-label">{{ section.label }}</span>
                <span class="mw-group-count" [class.mw-group-count--blue]="section.items.length > 0">{{ section.items.length }}</span>
              </button>
              <ng-container *ngIf="!collapsed()[si]">
                <div *ngFor="let task of section.items; let last = last"
                     class="mw-data-row" [class.mw-data-row--last]="last">
                  <div class="mw-td mw-th-patient">
                    <svg *ngIf="task.severity === 'critical'" class="mw-crit" width="12" height="12" viewBox="0 0 14 14" fill="none">
                      <circle cx="7" cy="7" r="7" fill="#E8622A"/>
                      <path d="M7 3.5v4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
                      <circle cx="7" cy="10" r="0.7" fill="#fff"/>
                    </svg>
                    <div class="mw-patient-cell">
                      <span class="mw-patient-name">{{ task.patient }}</span>
                      <span class="mw-patient-pid" *ngIf="taskCols()['pid']">{{ task.pid }}</span>
                    </div>
                  </div>
                  <div class="mw-td mw-th-order" *ngIf="taskCols()['taskName']">
                    <span class="mw-order-name">{{ task.taskName }}</span>
                  </div>
                  <div class="mw-td mw-th-assignee mw-secondary" *ngIf="taskCols()['time']">{{ task.time }}</div>
                  <div class="mw-td mw-th-tasks mw-secondary" *ngIf="taskCols()['source']">{{ task.source }}</div>
                </div>
              </ng-container>
            </div>
          </ng-container>
        </div>
      </ng-container>

    </div>
  `,
  styles: `
    :host { display: block; }

    .mw-card {
      background: var(--bg-card-default, #ffffff);
      border-radius: var(--borderradius_two, 16px);
      box-shadow: var(--softshadow, 0 3px 6px 0 rgba(48,52,55,0.10));
      width: 100%;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-sizing: border-box;
    }

    /* ── Header ───────────────────────────────── */
    .mw-header { display: flex; align-items: center; justify-content: space-between; }
    .mw-header-right { display: flex; align-items: center; gap: 8px; }

    .mw-title {
      font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 500;
      line-height: 28px; color: var(--text-primary, #282c2f);
    }

    /* Toggle pill */
    .mw-toggle { display: flex; align-items: center; gap: 2px; background: #edeeee; border-radius: 8px; padding: 2px; }
    .mw-toggle-btn {
      padding: 4px 14px; border: none; background: transparent; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500; color: #64676a;
      cursor: pointer; transition: background 120ms, color 120ms;
    }
    .mw-toggle-btn--active { background: #fff; color: #282c2f; box-shadow: 0 1px 3px rgba(48,52,55,0.12); }
    .mw-toggle-btn:not(.mw-toggle-btn--active):hover { background: #d8d9da; color: #282c2f; }

    /* Settings */
    .mw-settings-wrap { position: relative; }
    .mw-settings-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; border: 1px solid #d8d9da; border-radius: 8px;
      background: #fff; color: #64676a; cursor: pointer;
      transition: background 120ms, color 120ms, border-color 120ms;
    }
    .mw-settings-btn:hover, .mw-settings-btn--active { background: #f0f4ff; color: #1861f2; border-color: #1861f2; }
    .mw-settings-panel {
      position: absolute; top: calc(100% + 6px); right: 0; z-index: 100;
      min-width: 180px; background: #fff; border: 1px solid #d8d9da;
      border-radius: 10px; box-shadow: 0 6px 20px rgba(48,52,55,0.14); padding: 8px 0;
    }
    .mw-settings-title {
      padding: 6px 14px 8px; font-family: 'Inter', sans-serif; font-size: 11px;
      font-weight: 600; color: #64676a; text-transform: uppercase; letter-spacing: 0.06em;
      border-bottom: 1px solid #edeeee; margin-bottom: 4px;
    }
    .mw-settings-row {
      display: flex; align-items: center; gap: 10px; padding: 7px 14px;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
      cursor: pointer; transition: background 100ms; user-select: none;
    }
    .mw-settings-row:hover { background: #f6f6f7; }
    .mw-settings-row--disabled { color: #a0a3a5; cursor: default; }
    .mw-settings-row--disabled:hover { background: transparent; }
    .mw-checkbox { width: 15px; height: 15px; accent-color: #1861f2; cursor: pointer; flex-shrink: 0; }

    /* ── Sections ─────────────────────────────── */
    .mw-sections { display: flex; flex-direction: column; gap: 8px; }

    /* Column widths */
    .mw-th-patient  { width: 160px; flex-shrink: 0; }
    .mw-th-order    { flex: 1; min-width: 0; }
    .mw-th-assignee { width: 160px; flex-shrink: 0; }
    .mw-th-tasks    { width: 130px; flex-shrink: 0; }

    .mw-section {
      border: 1px solid #cbcccd;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(48,52,55,0.08);
    }

    /* Group / status header row */
    .mw-group-row {
      display: flex; align-items: center; gap: 8px;
      height: 44px; padding: 0 14px;
      background: #f6f6f7; border: none; border-bottom: 1px solid #cbcccd;
      width: 100%; text-align: left; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; color: #282c2f;
      transition: background 100ms;
    }
    .mw-group-row[aria-expanded="false"] { border-bottom: none; background: #f6f6f7; }
    .mw-group-row:hover { background: #edeeee; }

    .mw-chevron {
      display: inline-flex; align-items: center; color: #64676a;
      transition: transform 150ms ease; transform: rotate(-90deg);
    }
    .mw-chevron--open { transform: rotate(0deg); }

    .mw-group-label { flex: 1; }

    .mw-group-count {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px;
      background: #d8d9da; color: #64676a;
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600; line-height: 1;
    }
    .mw-group-count--blue { background: #1861f2; color: #fff; }

    /* Data rows */
    .mw-data-row {
      display: flex; align-items: center; height: 48px;
      background: #fff; cursor: pointer;
      border-top: 1px solid #e8e9ea;
      transition: background 120ms ease;
      overflow: hidden;
    }
    .mw-data-row--last { border-bottom: none; }
    .mw-data-row:hover { background: var(--table-row-hover, #ddddde) !important; }

    .mw-td {
      display: flex; align-items: center; padding: 0 12px; height: 100%;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
      overflow: hidden;
    }

    /* Patient cell — name + pid stacked */
    .mw-patient-cell { display: flex; flex-direction: column; min-width: 0; gap: 1px; }
    .mw-patient-name { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mw-patient-pid  { font-size: 12px; color: #a0a3a5; font-weight: 400; }

    .mw-crit { flex-shrink: 0; margin-right: 6px; }

    /* Order/task name */
    .mw-order-name {
      font-weight: 500; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-width: 0;
    }

    /* Tasks badge */
    .mw-tasks-badge {
      font-size: 13px; color: #64676a; white-space: nowrap;
    }

    .mw-secondary { color: #64676a; font-size: 13px; }
  `,
})
export class MessagesWidget {
  private readonly ordersService = inject(OrdersService);

  readonly view      = signal<'orders' | 'tasks'>('orders');
  readonly collapsed = signal<boolean[]>([false, false, false]);
  readonly settingsOpen = signal(false);

  readonly orderCols = signal<Record<string, boolean>>({
    patient: true, pid: true, orderName: true, tasksStatus: true,
  });
  readonly taskCols = signal<Record<string, boolean>>({
    patient: true, pid: true, taskName: true, time: true, source: true,
  });

  readonly orderColDefs = [
    { key: 'patient',     label: 'Patient',      required: true  },
    { key: 'pid',         label: 'Patient ID',   required: false },
    { key: 'orderName',   label: 'Order name',   required: false },
    { key: 'tasksStatus', label: 'Tasks',        required: false },
  ];
  readonly taskColDefs = [
    { key: 'patient',  label: 'Patient',    required: true  },
    { key: 'pid',      label: 'Patient ID', required: false },
    { key: 'taskName', label: 'Tasks',      required: false },
    { key: 'time',     label: 'Due date',   required: false },
    { key: 'source',   label: 'Source',     required: false },
  ];

  readonly orderSections = computed(() => {
    const all = this.ordersService.dashOrders();
    return [
      { label: 'New',         items: all.filter(o => o.status === 'new')         },
      { label: 'In progress', items: all.filter(o => o.status === 'in-progress') },
      { label: 'Completed',   items: all.filter(o => o.status === 'completed')   },
    ];
  });

  readonly taskSections = computed(() => {
    const all = this.ordersService.dashTasks();
    return [
      { label: 'New',         items: all.filter(t => t.status === 'new')         },
      { label: 'In progress', items: all.filter(t => t.status === 'in-progress') },
      { label: 'Completed',   items: all.filter(t => t.status === 'completed')   },
    ];
  });

  toggleSettings(e: Event): void { e.stopPropagation(); this.settingsOpen.update(v => !v); }
  toggleOrderCol(key: string): void { this.orderCols.update(c => ({ ...c, [key]: !c[key] })); }
  toggleTaskCol(key: string): void  { this.taskCols.update(c => ({ ...c, [key]: !c[key] })); }

  toggleSection(index: number): void {
    this.collapsed.update(arr => { const n = [...arr]; n[index] = !n[index]; return n; });
  }

  @HostListener('document:click')
  onDocumentClick(): void { this.settingsOpen.set(false); }
}
