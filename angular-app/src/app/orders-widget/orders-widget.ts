import { Component, inject, signal } from '@angular/core';
import { NgFor, NgIf, LowerCasePipe } from '@angular/common';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { OrdersService } from '../orders.service';
import type { OrderRow, TaskRow } from '../orders.service';

// Short descriptions for mocked orders
const ORDER_DESC: Record<string, string> = {
  'o1':  'Monitor vitals and pain every 4 hours. Wound drain in situ — inspect and document output.',
  'o2':  'IV fluid resuscitation with NaCl 0.9% 500 ml every 8h. Monitor fluid balance and IV access site.',
  'o3':  'Continuous cardiac monitoring protocol. ECG 12-lead and rhythm checks every 4 hours.',
  'o4':  "IV fluid maintenance with Hartmann's solution. Monitor fluid balance and electrolytes.",
  'o5':  'Post hip replacement rehabilitation. Physiotherapy, mobility exercises and pain management.',
  'o6':  'Wound care protocol with daily dressing changes. Monitor for signs of infection.',
  'o7':  'Oral rehydration therapy. Monitor fluid intake and urine output.',
  'o8':  'Nebuliser therapy every 4 hours. Monitor SpO₂ and respiratory rate.',
  'o9':  'Continuous respiratory monitoring. SpO₂, RR and breath sounds every 2 hours.',
  'o10': 'Blood glucose monitoring every 4 hours. Adjust insulin sliding scale as required.',
  'o11': 'Fluid restriction plan 1.5 L/24h. Monitor daily weight and oedema.',
  'o12': 'CT chest with contrast for radiologist review. Results to be discussed at MDT.',
  'o13': 'Apply compression stockings and instruct patient. Check for comfort and circulation.',
  'o14': 'Urinary catheterisation for bladder decompression. Monitor urine output hourly.',
  'o15': 'Post-operative physiotherapy following knee repair. Daily sessions with mobility progression.',
  'o16': 'Discharge planning checklist — medications, referrals and follow-up appointment.',
  'o17': 'Nutritional assessment and dietary plan. Supplement high-protein diet.',
  'o18': 'Pain management — cancelled per patient request. Review analgesics.',
};

interface OrderSection {
  label: string;
  items: OrderRow[];
  startCollapsed: boolean;
}

interface TaskSection {
  label: string;
  items: TaskRow[];
  startCollapsed: boolean;
}

@Component({
  selector: 'app-orders-widget',
  standalone: true,
  imports: [NgFor, NgIf, LowerCasePipe, NgbAccordionModule],
  template: `
    <!--
      ASSUMPTIONS AND DEFERRALS
      - Title changed to "Orders assigned to me" with toggle to "Tasks assigned to me".
      - Tasks tab uses caTaskRows from OrdersService grouped by status.
      - Sections: New, In progress, Completed. Cancelled are omitted.
      - New and In progress start expanded; Completed starts collapsed.
      - Critical severity items show orange "!" icon.
      - "+" button is a no-op.
    -->
    <div class="ow-card">

      <!-- Title row -->
      <div class="ow-title-row">
        <span class="ow-title">{{ activeTab() === 'orders' ? 'Orders assigned to me' : 'Tasks assigned to me' }}</span>

      </div>

      <!-- Tab toggle -->
      <div class="ow-tabs">
        <button class="ow-tab" [class.ow-tab--active]="activeTab() === 'orders'" (click)="activeTab.set('orders')">Orders</button>
        <button class="ow-tab" [class.ow-tab--active]="activeTab() === 'tasks'"  (click)="activeTab.set('tasks')">Tasks</button>
      </div>

      <!-- ORDERS accordion -->
      <div *ngIf="activeTab() === 'orders'" ngbAccordion class="ow-accordion">
        <div ngbAccordionItem
             *ngFor="let section of orderSections; trackBy: trackByLabel"
             [collapsed]="section.startCollapsed"
             [destroyOnHide]="false">
          <h2 ngbAccordionHeader>
            <button ngbAccordionButton class="ow-acc-btn">
              <span class="ow-btn-chevron">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6"
                        stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="ow-btn-label">{{ section.label }}</span>
              <span class="ow-badge" [class.ow-badge--blue]="section.items.length > 0">{{ section.items.length }}</span>
            </button>
          </h2>
          <div ngbAccordionCollapse>
            <div ngbAccordionBody>
              <ng-template>
                <div *ngFor="let order of section.items" class="ow-order-row">
                  <div class="ow-order-headline">
                    <span *ngIf="order.severity === 'critical'" class="ow-urgency-icon" title="Critical">!</span>
                    <span class="ow-order-name">{{ order.orderName }}</span>
                    <span class="ow-bull">&bull;</span>
                    <span class="ow-patient-name">{{ order.patient }}</span>
                    <span class="ow-patient-pid">{{ order.pid }}</span>
                  </div>
                  <div class="ow-order-desc">{{ descFor(order.id) }}</div>
                  <div class="ow-order-meta">Expected delivery date: {{ order.deadline }}&nbsp;&bull;&nbsp;Created: {{ order.created }}, {{ order.createdBy }}</div>
                </div>
                <div *ngIf="section.items.length === 0" class="ow-empty-row">No {{ section.label | lowercase }} orders</div>
              </ng-template>
            </div>
          </div>
        </div>
      </div>

      <!-- TASKS accordion -->
      <div *ngIf="activeTab() === 'tasks'" ngbAccordion class="ow-accordion">
        <div ngbAccordionItem
             *ngFor="let section of taskSections; trackBy: trackByLabel"
             [collapsed]="section.startCollapsed"
             [destroyOnHide]="false">
          <h2 ngbAccordionHeader>
            <button ngbAccordionButton class="ow-acc-btn">
              <span class="ow-btn-chevron">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6"
                        stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="ow-btn-label">{{ section.label }}</span>
              <span class="ow-badge" [class.ow-badge--blue]="section.items.length > 0">{{ section.items.length }}</span>
            </button>
          </h2>
          <div ngbAccordionCollapse>
            <div ngbAccordionBody>
              <ng-template>
                <div *ngFor="let task of section.items" class="ow-order-row">
                  <div class="ow-order-headline">
                    <span *ngIf="task.severity === 'critical'" class="ow-urgency-icon" title="Critical">!</span>
                    <span class="ow-order-name">{{ task.task }}</span>
                    <span class="ow-bull">&bull;</span>
                    <span class="ow-patient-name">{{ task.patient }}</span>
                    <span class="ow-patient-pid">{{ task.pid }}</span>
                  </div>
                  <div class="ow-order-desc" *ngIf="task.description">{{ task.description }}</div>
                  <div class="ow-order-meta">{{ task.execution }}&nbsp;&bull;&nbsp;{{ task.sourceLabel }}&nbsp;&bull;&nbsp;{{ task.assignedBy }}</div>
                </div>
                <div *ngIf="section.items.length === 0" class="ow-empty-row">No {{ section.label | lowercase }} tasks</div>
              </ng-template>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: `
    :host { display: block; }

    /* ── Outer card ── */
    .ow-card {
      background: var(--bg-card-default, #ffffff);
      border-radius: 16px;
      border: 1px solid #e3e4e5;
      box-shadow: 0 2px 8px 0 rgba(48, 52, 55, 0.08);
      width: 480px;
      flex-shrink: 0;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-sizing: border-box;
    }

    /* ── Title row ── */
    .ow-title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ow-title {
      font-family: 'Inter', sans-serif;
      font-size: 18px;
      font-weight: 500;
      line-height: 28px;
      color: var(--text-primary, #282c2f);
    }


    /* ── Tab toggle ── */
    .ow-tabs {
      display: flex;
      background: #f0f1f2;
      border-radius: 8px;
      padding: 3px;
      gap: 2px;
    }
    .ow-tab {
      flex: 1;
      height: 30px;
      border: none;
      border-radius: 6px;
      background: transparent;
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      font-weight: 500;
      color: #64676a;
      cursor: pointer;
      transition: background 120ms, color 120ms;
    }
    .ow-tab--active {
      background: #ffffff;
      color: #282c2f;
      font-weight: 600;
      box-shadow: 0 1px 3px 0 rgba(48,52,55,0.12);
    }
    .ow-tab:not(.ow-tab--active):hover { background: #e8e9ea; }

    /* ── Accordion overrides ── */
    .ow-accordion {
      --bs-accordion-body-padding-x: 0;
      --bs-accordion-body-padding-y: 0;
      --bs-accordion-border-color: #e3e4e5;
      --bs-accordion-border-width: 1px;
      --bs-accordion-border-radius: 8px;
      --bs-accordion-inner-border-radius: 7px;
      --bs-accordion-btn-bg: #ffffff;
      --bs-accordion-active-bg: #ffffff;
      --bs-accordion-active-color: var(--text-primary, #282c2f);
      --bs-accordion-btn-color: var(--text-primary, #282c2f);
      --bs-accordion-btn-focus-box-shadow: none;
      --bs-accordion-btn-padding-x: 16px;
      --bs-accordion-btn-padding-y: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    /* Each accordion item is a rounded card with grey bg, no internal dividers */
    .ow-accordion .accordion-item {
      border: 1px solid #e3e4e5 !important;
      border-radius: 8px !important;
      overflow: hidden !important;
      margin: 0 !important;
      background: #f6f6f7 !important;
    }

    /* Button overrides live in global styles.scss (.ow-accordion .accordion-button)
       because Bootstrap global styles beat Angular-scoped ones for color and ::after.
       Only inner-span styles (chevron rotation) go here — they work fine as descendants. */

    /* Right chevron — points down when expanded, right when collapsed */
    .ow-btn-chevron {
      display: inline-flex;
      align-items: center;
      color: #64676a;
      flex-shrink: 0;
      transform: rotate(0deg);        /* expanded = chevron points down */
      transition: transform 150ms ease;
    }
    .ow-acc-btn.accordion-button.collapsed .ow-btn-chevron {
      transform: rotate(-90deg);      /* collapsed = chevron points right */
    }

    /* Label: takes remaining space — explicit color beats Bootstrap's cascade on the parent button */
    .ow-btn-label {
      flex: 1;
      color: #282c2f;
      font-size: 14px;
      font-weight: 600;
    }

    /* Count badge — 24px circle matching Figma */
    .ow-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
      padding: 0 7px;
      border-radius: 12px;
      background: #e3e4e5;
      color: #64676a;
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      flex-shrink: 0;
    }
    .ow-badge--blue {
      background: #1861f2;
      color: #fff;
    }

    /* ── Order row ── */
    .ow-order-row {
      padding: 12px 16px;
      background: #f6f6f7;
      border: none;
      display: flex;
      flex-direction: column;
      gap: 4px;
      cursor: pointer;
      transition: background 120ms ease;
    }
    .ow-order-row:hover { background: #edeeee; }

    /* Headline */
    .ow-order-headline {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: nowrap;
      overflow: hidden;
    }
    /* Orange "!" urgency icon — matches Figma filled circle */
    .ow-urgency-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      min-width: 16px;
      border-radius: 50%;
      background: #e8622a;
      color: #fff;
      font-family: 'Inter', sans-serif;
      font-size: 10px;
      font-weight: 800;
      line-height: 1;
      flex-shrink: 0;
      user-select: none;
    }
    .ow-order-name {
      font-family: 'Inter', sans-serif;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary, #282c2f);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex-shrink: 1;
      min-width: 0;
    }
    .ow-bull {
      color: #a0a3a5;
      font-size: 14px;
      flex-shrink: 0;
    }
    .ow-patient-name {
      font-family: 'Inter', sans-serif;
      font-size: 14px;
      font-weight: 400;
      color: var(--text-primary, #282c2f);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex-shrink: 2;
      min-width: 0;
    }
    .ow-patient-pid {
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      font-weight: 400;
      color: #64676a;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Description — clamp to 3 lines */
    .ow-order-desc {
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      font-weight: 400;
      color: #64676a;
      line-height: 18px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Metadata line — wraps fully, no truncation */
    .ow-order-meta {
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      color: #a0a3a5;
      line-height: 16px;
    }

    /* Empty section placeholder */
    .ow-empty-row {
      padding: 12px 14px;
      font-family: 'Inter', sans-serif;
      font-size: 13px;
      color: #a0a3a5;
      background: #f6f6f7;
    }
  `
})
export class OrdersWidget {
  private svc = inject(OrdersService);

  // ASSUMPTION: current user is Dr. Sabine Keller (shown in app header)
  private readonly ME = 'Dr. Sabine Keller';

  activeTab = signal<'orders' | 'tasks'>('orders');

  get orderSections(): OrderSection[] {
    const orders = this.svc.caOrders().filter(o =>
      o.status !== 'cancelled' && o.assignedTo === this.ME
    );
    return [
      { label: 'New',         items: orders.filter(o => o.status === 'new'),         startCollapsed: false },
      { label: 'In progress', items: orders.filter(o => o.status === 'in-progress'), startCollapsed: false },
      { label: 'Completed',   items: orders.filter(o => o.status === 'completed'),   startCollapsed: true  },
    ];
  }

  get taskSections(): TaskSection[] {
    // "Tasks assigned to me" = tasks from orders where I am the responsible person (assignedTo)
    const myOrderLabels = new Set(
      this.svc.caOrders()
        .filter(o => o.assignedTo === this.ME)
        .map(o => `Order ${o.id}`)
    );
    const tasks = this.svc.caTaskRows().filter(t =>
      t.status !== 'cancelled' &&
      (t.nurse === this.ME || myOrderLabels.has(t.sourceLabel))
    );
    return [
      { label: 'New',         items: tasks.filter(t => t.status === 'new'),         startCollapsed: false },
      { label: 'In progress', items: tasks.filter(t => t.status === 'in-progress'), startCollapsed: false },
      { label: 'Completed',   items: tasks.filter(t => t.status === 'completed'),   startCollapsed: true  },
    ];
  }

  trackByLabel(_i: number, s: { label: string }): string { return s.label; }

  descFor(id: string): string {
    return ORDER_DESC[id] ?? 'Order details available in the patient record.';
  }
}
