// ============================================================
// BASELINE LOCKED — approved by PO on 6 May 2026
// DO NOT change: dashboard background (transparent), tab font
// (Open Sans 16px #1861f2), 4px blue underline, settings icon.
// Only add new widgets inside .widget-area.
// ============================================================
import { Component, Output, EventEmitter, signal } from '@angular/core';
import { RecentPatients } from '../recent-patients/recent-patients';
import { OrdersWidget } from '../orders-widget/orders-widget';
import { TasksWidget } from '../tasks-widget/tasks-widget';
import type { Patient } from '../recent-patients/recent-patients';
const SETTINGS = 'https://www.figma.com/api/mcp/asset/95a5a45c-f840-4608-b0e9-3c09a11b06b3';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RecentPatients, OrdersWidget, TasksWidget],
  template: `
    <!--
      Dashboard content — Figma node I2207:22162;789:24820
      Tab bar: "Home dashboard" Open Sans Regular 16px #1861f2, 4px blue underline
      Settings icon: 24x24 at top right
    -->
    <main class="dashboard-main">

      <!-- Tab bar — Figma: IPHC_Tabs + Settings icon -->
      <div class="tab-bar">
        <div class="tabs-row">
          <!-- Active tab: Open Sans 16px #1861f2, 4px blue rounded underline -->
          <div class="iphc-tab iphc-tab-active">
            <div class="tab-text-row">
              <span class="tab-label tab-label-active">Home dashboard</span>
            </div>
            <div class="tab-underline tab-underline-active"></div>
          </div>
          <!-- Second tab: invisible placeholder (opacity:0), gray underline -->
          <div class="iphc-tab iphc-tab-spacer">
            <div class="tab-text-row">
              <span class="tab-label" style="opacity:0">.</span>
            </div>
            <div class="tab-underline tab-underline-inactive"></div>
          </div>
        </div>
        <!-- Settings icon — Figma: 24x24 -->
        <button type="button" class="settings-btn" aria-label="Widget settings">
          <img src="${SETTINGS}" alt="" style="width:24px;height:24px;object-fit:contain" />
        </button>
      </div>

      <!-- Widget area -->
      <div class="widget-area">
        <app-recent-patients (patientSelected)="patientSelected.emit($event)" />
        <app-orders-widget />
        <app-tasks-widget />
      </div>

    </main>
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; }

    .dashboard-main {
      display: flex; flex-direction: column; flex: 1;
      padding: 8px; gap: 8px;
      background: transparent; /* texture shows through */
    }

    /* Tab bar — Figma: flex, gap-8px, items-start, border-bottom */
    .tab-bar {
      display: flex; align-items: flex-end; justify-content: space-between;
      gap: 8px; border-bottom: 1px solid #ddddde;
      flex-shrink: 0;
    }

    .tabs-row {
      display: flex; gap: 2px; align-items: flex-start; flex: 1; min-width: 0;
    }

    /* Figma: .IPHC_tab — flex-col, items-start, pt-2px, rounded-4px */
    .iphc-tab {
      display: flex; flex-direction: column; align-items: flex-start;
      padding-top: 2px; border-radius: 4px; flex-shrink: 0;
    }

    .iphc-tab-spacer { flex: 1; min-width: 0; }

    .tab-text-row {
      display: flex; gap: 8px; align-items: center;
      padding: 0 12px; min-width: 80px;
    }

    .iphc-tab-spacer .tab-text-row { padding: 0 16px; min-width: 64px; }

    /* Figma: Open Sans Regular 16px, text-center */
    .tab-label {
      font-family: 'Open Sans', sans-serif; font-size: 16px; font-weight: 400;
      line-height: 24px; text-align: center; flex: 1; min-width: 0;
    }
    /* Active tab: color var(--text-highlight, #1861f2) */
    .tab-label-active { color: #1861f2; }

    /* Figma: 4px underline bar, rounded-4px */
    .tab-underline { height: 4px; border-radius: 4px; width: 100%; }
    .tab-underline-active   { background: #1861f2; } /* var(--color-primary) */
    .tab-underline-inactive { background: #ddddde; } /* var(--color-secondary) */

    .settings-btn {
      background: transparent; border: none; cursor: pointer;
      display: flex; align-items: center; padding: 4px; margin-bottom: 4px;
      border-radius: 4px;
    }
    .settings-btn:hover { background: #edeeee; }

    /* Widget area — flex row, wraps on narrow screens */
    .widget-area {
      flex: 1; overflow: auto;
      display: flex; flex-wrap: wrap; gap: 12px;
      align-items: flex-start; align-content: flex-start;
    }
    /* Equal height for all widgets */
    .widget-area > * { height: 420px; }
  `
})
export class Dashboard {
  @Output() patientSelected = new EventEmitter<{ patient: Patient; index: number }>();
  activeTab = signal('home');
}
