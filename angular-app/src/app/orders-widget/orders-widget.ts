import { Component, signal, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'app-orders-widget',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <!--
      ASSUMPTIONS AND DEFERRALS
      - Now uses caOrders (OrderRow[]) directly — richer data matches Figma column structure.
      - "New order" button is a no-op in dashboard widget context (modal not wired here).
      - Filter chips (My tasks, My open tasks, Referrals) are UI-only quick-filters; not server-backed.
      - "My open tasks" chip shown active by default, matching Figma default state.
      - Active filter chips (2102Y, Ward order, etc.) are static mocked values; real impl derives from filter state.
      - "Executing unit" rendered as plain text, not editable dropdown (read-only in widget context).
      - Critical rows sorted to top.
      - Row/order name clicks are no-ops (no router in dashboard widget context).
    -->
    <div class="ow-card">

      <!-- ── Title bar ── -->
      <div class="ow-titlebar px-3 pt-3 pb-1">
        <span class="ow-title">Orders and tasks</span>
      </div>

      <!-- ── Toolbar row 1: search · quick-filter chips · action buttons ── -->
      <div class="ow-tb1 px-3 pb-1 d-flex align-items-center gap-2 flex-wrap">

        <!-- Search -->
        <input type="search" class="ow-search" placeholder="Search…"
               [value]="searchText()"
               (input)="searchText.set($any($event.target).value)"
               aria-label="Search orders" />

        <!-- Filter icon -->
        <button class="ow-icon-btn" aria-label="Advanced filter">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
          </svg>
        </button>

        <!-- Quick-filter chips -->
        <span class="ow-chip"
              [class.ow-chip-pref-active]="quickFilter() === 'my-tasks'"
              (click)="quickFilter.set(quickFilter() === 'my-tasks' ? 'all' : 'my-tasks')">
          My tasks
        </span>
        <span class="ow-chip"
              [class.ow-chip-pref-active]="quickFilter() === 'my-open'"
              (click)="quickFilter.set(quickFilter() === 'my-open' ? 'all' : 'my-open')">
          My open tasks
          <span class="ow-chip-x" *ngIf="quickFilter() === 'my-open'"
                (click)="$event.stopPropagation(); quickFilter.set('all')">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </span>
        </span>
        <span class="ow-chip"
              [class.ow-chip-pref-active]="quickFilter() === 'referrals'"
              (click)="quickFilter.set(quickFilter() === 'referrals' ? 'all' : 'referrals')">
          Referrals
        </span>

        <!-- Right: action buttons -->
        <div class="ms-auto d-flex align-items-center gap-2">
          <button class="ow-btn ow-btn-secondary" (click)="clearFilters()">Clear filters</button>
          <button class="ow-btn ow-btn-primary" (click)="$event.preventDefault()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New order
          </button>
        </div>
      </div>

      <!-- ── Toolbar row 2: active filter chips · row count ── -->
      <div class="ow-tb2 px-3 pb-2 d-flex align-items-center gap-1 flex-wrap">
        <ng-container *ngFor="let f of activeFilters(); let i = index">
          <span class="ow-chip-view">
            {{ f }}
            <span class="ow-chip-x" (click)="removeActiveFilter(i)">
              <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
            </span>
          </span>
        </ng-container>
        <span class="ow-row-count ms-auto">{{ visibleOrders().length }} rows</span>
      </div>

      <!-- ── Table ── -->
      <div class="ow-table-wrap">
        <table class="ow-table">
          <thead>
            <tr>
              <th class="ow-th-time">Time <span class="ow-sort-arrow">↑</span></th>
              <th class="ow-th-patient">Patient</th>
              <th class="ow-th-status">Status</th>
              <th class="ow-th-tasks">Tasks/orders</th>
              <th class="ow-th-unit">Executing unit</th>
              <th class="ow-th-clinician">Responsible clinician</th>
              <th class="ow-th-assignedby">Assigned by</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let o of visibleOrders()"
                [class.ow-row-critical]="o.severity === 'critical'">
              <td class="ow-td-time">{{ o.created }}</td>
              <td class="ow-td-patient">
                <div class="ow-pt-name">{{ o.patient }}</div>
                <div class="ow-pt-pid">{{ o.pid }}</div>
              </td>
              <td class="ow-td-status">
                <div class="ow-badges">
                  <span *ngIf="o.severity === 'critical'" class="ow-badge ow-badge-critical">Critical</span>
                  <span class="ow-badge" [class]="statusClass(o.status)">{{ statusLabel(o.status) }}</span>
                </div>
              </td>
              <td class="ow-td-tasks">
                <span class="ow-tasks-txt">{{ o.tasks }} tasks completed</span>
                <svg class="ow-info-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="0.5" fill="currentColor"/>
                </svg>
              </td>
              <td class="ow-td-unit">{{ o.unit }}</td>
              <td class="ow-td-clinician">{{ o.assignedTo }}</td>
              <td class="ow-td-assignedby">{{ o.createdBy }}</td>
            </tr>
          </tbody>
        </table>
        <div class="ow-empty" *ngIf="visibleOrders().length === 0">
          No orders match the current filters.
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; flex: 1; height: 100%; min-width: 0; }

    /* Card */
    .ow-card {
      height: 100%; display: flex; flex-direction: column; overflow: hidden;
      background: #fff; border-radius: 8px;
      box-shadow: 0 3px 6px rgba(48, 52, 55, 0.05);
    }

    /* Title — Figma: Inter 22px Regular #282c2f */
    .ow-titlebar { flex-shrink: 0; }
    .ow-title {
      font-family: Inter, sans-serif; font-size: 22px; font-weight: 400;
      line-height: 32px; color: #282c2f;
    }

    /* Toolbars */
    .ow-tb1, .ow-tb2 { flex-shrink: 0; }

    /* Search — Figma: border #86888b, radius 8px, height 32px */
    .ow-search {
      flex: 0 1 200px; min-width: 80px; height: 32px;
      padding: 0 12px; font-size: 14px;
      border: 1px solid #86888b; border-radius: 8px;
      background: #fff; color: #282c2f; outline: none;
    }
    .ow-search::placeholder { color: #a9aaac; }
    .ow-search:focus { border-color: #1861f2; }

    /* Icon button — Figma: 32x32, grey bg, radius 6px */
    .ow-icon-btn {
      width: 32px; height: 32px; flex-shrink: 0;
      display: inline-flex; align-items: center; justify-content: center;
      background: #f6f6f7; border: 1px solid #f6f6f7; border-radius: 6px;
      cursor: pointer; color: #64676a;
    }
    .ow-icon-btn:hover { background: #edeeee; }

    /* Quick-filter chips — Figma: height 28px, radius 16px, font 14px medium */
    .ow-chip {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 2px 12px; white-space: nowrap; user-select: none;
      font-size: 14px; font-weight: 500; border-radius: 16px;
      background: #edeeee; color: #64676a; cursor: pointer;
    }
    .ow-chip:hover { background: #d8d9da; }
    /* Active preference chip — Figma: green300 #94e4b3 bg */
    .ow-chip-pref-active { background: #94e4b3 !important; color: #282c2f !important; }

    .ow-chip-x {
      display: inline-flex; align-items: center; cursor: pointer; opacity: 0.65;
    }
    .ow-chip-x:hover { opacity: 1; }

    /* Active view-filter chips — Figma: blue300 #89cdff bg */
    .ow-chip-view {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 2px 12px; white-space: nowrap; user-select: none;
      font-size: 14px; font-weight: 500; border-radius: 16px;
      background: #89cdff; color: #282c2f;
    }

    /* Row count */
    .ow-row-count { font-size: 12px; color: #64676a; white-space: nowrap; flex-shrink: 0; }

    /* Action buttons — Figma: height 32px, radius 6px, font 14px medium */
    .ow-btn {
      height: 32px; display: inline-flex; align-items: center; gap: 5px;
      padding: 0 12px; border-radius: 6px; font-size: 14px; font-weight: 500;
      border: 1px solid transparent; cursor: pointer; white-space: nowrap;
    }
    .ow-btn-secondary { background: #ddddde; border-color: #ddddde; color: #282c2f; }
    .ow-btn-secondary:hover { background: #cbcccd; }
    .ow-btn-primary   { background: #1861f2; border-color: #1861f2; color: #fff; }
    .ow-btn-primary:hover { background: #1451cc; }

    /* Table */
    .ow-table-wrap { flex: 1; overflow-y: auto; overflow-x: auto; min-height: 0; }
    .ow-table { width: 100%; border-collapse: collapse; font-size: 14px; color: #282c2f; }

    /* Table header — Figma: grey bg, 14px medium */
    .ow-table thead tr { background: #f6f6f7; border-bottom: 1px solid #ddddde; }
    .ow-table th {
      padding: 8px 12px; font-size: 14px; font-weight: 500;
      color: #282c2f; text-align: left; white-space: nowrap; border: none;
    }
    .ow-sort-arrow { color: #64676a; font-size: 11px; margin-left: 2px; }

    /* Rows */
    .ow-table tbody tr { border-bottom: 1px solid #edeeee; }
    .ow-table tbody tr:hover { background: #f6f6f7; }
    .ow-table td { padding: 8px 12px; vertical-align: middle; border: none; }

    /* Critical row — Figma: 3px red left border, light pink bg */
    .ow-row-critical td:first-child { border-left: 3px solid #bc2426; padding-left: 9px; }
    .ow-row-critical { background: #fff8f8 !important; }

    /* Patient cell */
    .ow-pt-name { font-weight: 500; white-space: nowrap; }
    .ow-pt-pid  { font-size: 12px; color: #64676a; }

    /* Status badges */
    .ow-badges { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .ow-badge {
      display: inline-flex; align-items: center;
      padding: 2px 10px; border-radius: 16px;
      font-size: 13px; font-weight: 500; white-space: nowrap;
      border: 1.5px solid transparent;
    }
    /* Critical — Figma: dark red filled */
    .ow-badge-critical  { background: #bc2426; color: #fff; border-color: #bc2426; }
    /* New — Figma: orange OUTLINE (transparent bg, orange border+text) */
    .ow-badge-new       { background: transparent; color: #c47900; border-color: #c47900; }
    /* In progress — Figma: blue300 filled */
    .ow-badge-inprogress{ background: #bae0ff; color: #282c2f; border-color: #bae0ff; }
    /* Completed — Figma: green300 filled */
    .ow-badge-completed { background: #94e4b3; color: #282c2f; border-color: #94e4b3; }
    /* Pending — Figma: grey filled */
    .ow-badge-pending   { background: #ddddde; color: #64676a; border-color: #ddddde; }
    /* Cancelled — Figma: dark red filled */
    .ow-badge-cancelled { background: #bc2426; color: #fff; border-color: #bc2426; }

    /* Tasks/orders column */
    .ow-tasks-txt { color: #64676a; }
    .ow-info-icon { color: #a9aaac; vertical-align: middle; margin-left: 4px; cursor: help; }

    /* Column minimum widths */
    .ow-th-time, .ow-td-time       { min-width: 105px; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .ow-th-patient, .ow-td-patient { min-width: 120px; }
    .ow-th-status, .ow-td-status   { min-width: 120px; }
    .ow-th-tasks, .ow-td-tasks     { min-width: 140px; white-space: nowrap; }
    .ow-th-unit, .ow-td-unit       { min-width: 80px;  white-space: nowrap; }
    .ow-th-clinician, .ow-td-clinician   { min-width: 130px; white-space: nowrap; }
    .ow-th-assignedby, .ow-td-assignedby { min-width: 130px; white-space: nowrap; }

    /* Empty state */
    .ow-empty { padding: 24px; text-align: center; color: #64676a; font-size: 13px; }
  `
})
export class OrdersWidget {
  private svc = inject(OrdersService);

  searchText   = signal('');
  // ASSUMPTION: "My open tasks" active by default — matches Figma default state
  quickFilter  = signal<'all' | 'my-tasks' | 'my-open' | 'referrals'>('my-open');
  // ASSUMPTION: Active view-filter chips are mocked initial values
  activeFilters = signal<string[]>(['2102Y', '2102Y', 'Ward order', 'Referral order', 'Phone order', 'New', 'In progress']);

  /** Orders sorted with critical first, then filtered by search text. */
  visibleOrders = computed(() => {
    const q = this.searchText().toLowerCase().trim();
    return this.svc.caOrders()
      .filter(o => !q || o.patient.toLowerCase().includes(q) || o.orderName.toLowerCase().includes(q))
      .sort((a, b) => (a.severity === 'critical' ? 0 : 1) - (b.severity === 'critical' ? 0 : 1));
  });

  clearFilters() {
    this.searchText.set('');
    this.quickFilter.set('all');
    this.activeFilters.set([]);
  }

  removeActiveFilter(i: number) {
    this.activeFilters.update(fs => fs.filter((_, idx) => idx !== i));
  }

  statusClass(s: string): string {
    const m: Record<string, string> = {
      'new':         'ow-badge-new',
      'in-progress': 'ow-badge-inprogress',
      'completed':   'ow-badge-completed',
      'pending':     'ow-badge-pending',
      'cancelled':   'ow-badge-cancelled',
    };
    return m[s] ?? '';
  }

  statusLabel(s: string): string {
    const m: Record<string, string> = {
      'new':         'New',
      'in-progress': 'In progress',
      'completed':   'Completed',
      'pending':     'Pending',
      'cancelled':   'Cancelled',
    };
    return m[s] ?? s;
  }
}
