// ============================================================
// .Proto-Menu / IPHC_Menu — updated to match Figma node 193-37547
// Asset URLs fetched ~12 May 2026 (expire ~19 May 2026)
// ============================================================
import { Component, Input, Output, EventEmitter } from '@angular/core';
// Fresh Figma asset URLs — fetched 12 May 2026
const ICO_MENU          = 'https://www.figma.com/api/mcp/asset/dfb006de-9c13-410a-9680-d0927b20d064'; // Hamburger/Menu
const ICO_HOME          = 'https://www.figma.com/api/mcp/asset/54618264-577c-44da-bbea-82bff47b7354'; // Home
const ICO_DASHBOARD     = 'https://www.figma.com/api/mcp/asset/8bd7edee-3320-4123-8374-a21d3a76ee2e'; // Dashboard (reused for Unit Overview)
const ICO_JOURNAL       = 'https://www.figma.com/api/mcp/asset/8ae994dc-9cf6-45d6-9444-7d61f53788aa'; // Book 2 / Journal view
const ICO_OBSERVATIONS  = 'https://www.figma.com/api/mcp/asset/9036cd1d-da8f-4d46-b318-8ec4c0c9ab2e'; // Graph 2 / Observations
const ICO_TASK_MGMT     = 'https://www.figma.com/api/mcp/asset/1b5a728d-de1f-460f-abbb-8d4d49f53f8c'; // Folder / Task Management
const ICO_LABORATORY    = 'https://www.figma.com/api/mcp/asset/ed006262-e874-4807-aef3-90250e986179'; // Lab 3
const ICO_RADIOLOGY     = 'https://www.figma.com/api/mcp/asset/0aba3892-e348-47b8-9f73-bbc843411d38'; // Radiology
const ICO_ORDERS        = 'https://www.figma.com/api/mcp/asset/4b0436d6-3537-4b77-a608-e17915b5f2a2'; // Orders (Better)
const ICO_MEDICATION    = 'https://www.figma.com/api/mcp/asset/b111e2f2-71c4-4ba1-b2f8-a461556d24c3'; // Medication (Better)
const ICO_MEDSTANDARDS  = 'https://www.figma.com/api/mcp/asset/68886a6c-51ee-41f4-af57-40d700ca3de3'; // MedStandards
const ICO_STATISTICS    = 'https://www.figma.com/api/mcp/asset/9e977326-2ab1-4120-b775-d222e66b1938'; // Statistics
const ICO_HELP          = 'https://www.figma.com/api/mcp/asset/f74bf56b-720f-433d-8062-19860c012d5f'; // Help
const ICO_SETTINGS      = 'https://www.figma.com/api/mcp/asset/f4d4d0d0-2008-4144-b6fd-b3bdc0b56f9e'; // Settings/Eq

@Component({
  selector: 'app-side-nav',
  standalone: true,
  template: `
    <!--
      .Proto-Menu — Figma node 193-37547 "05 Dashboard" > Proto-Menu
      Width: 80px, padding: 8px, border-radius: 8px
      All buttons: icon top + label bottom, 48×64px footprint
    -->
    <nav class="proto-menu" aria-label="Application navigation">

      <!-- Group 1: Menu, Home, Dashboard -->
      <div class="proto-menu-top">
        <button type="button" class="nav-btn" aria-label="Menu">
          <img src="${ICO_MENU}" alt="" class="nav-icon" />
          <span class="nav-lbl">Menu</span>
        </button>
        <button type="button" class="nav-btn"
                [class.nav-btn-active]="activeView === 'home'"
                (click)="viewChange.emit('home')" aria-label="Home"
                [attr.aria-current]="activeView === 'home' ? 'page' : null">
          <img src="${ICO_HOME}" alt="" class="nav-icon" />
          <span class="nav-lbl">Home</span>
        </button>
        <button type="button" class="nav-btn" aria-label="Dashboard">
          <img src="${ICO_DASHBOARD}" alt="" class="nav-icon" />
          <span class="nav-lbl">Dashboard</span>
        </button>

        <!-- Divider -->
        <div class="nav-divider"></div>

        <!-- Group 2: Journal view, Observations -->
        <button type="button" class="nav-btn" aria-label="Journal view">
          <img src="${ICO_JOURNAL}" alt="" class="nav-icon" />
          <span class="nav-lbl">Journal view</span>
        </button>
        <button type="button" class="nav-btn" aria-label="Observations">
          <img src="${ICO_OBSERVATIONS}" alt="" class="nav-icon" />
          <span class="nav-lbl">Observations</span>
        </button>

        <!-- Divider -->
        <div class="nav-divider"></div>

        <!-- Group 3: Unit Overview, Task Management, Laboratory, Radiology, Orders, Medication, MedStandards, Statistics -->
        <button type="button" class="nav-btn" aria-label="Unit Overview">
          <img src="${ICO_DASHBOARD}" alt="" class="nav-icon" />
          <span class="nav-lbl">Unit Overview</span>
        </button>
        <button type="button" class="nav-btn"
                [class.nav-btn-active]="activeView === 'care-actions'"
                (click)="viewChange.emit('care-actions')" aria-label="Task Management"
                [attr.aria-current]="activeView === 'care-actions' ? 'page' : null">
          <img src="${ICO_TASK_MGMT}" alt="" class="nav-icon" />
          <span class="nav-lbl">Task Manage...</span>
        </button>
        <button type="button" class="nav-btn" aria-label="Laboratory">
          <img src="${ICO_LABORATORY}" alt="" class="nav-icon" />
          <span class="nav-lbl">Laboratory</span>
        </button>
        <button type="button" class="nav-btn" aria-label="Radiology">
          <img src="${ICO_RADIOLOGY}" alt="" class="nav-icon" />
          <span class="nav-lbl">Radiology</span>
        </button>
        <button type="button" class="nav-btn"
                [class.nav-btn-active]="activeView === 'care-actions'"
                (click)="viewChange.emit('care-actions')" aria-label="Orders (Better)"
                [attr.aria-current]="activeView === 'care-actions' ? 'page' : null">
          <img src="${ICO_ORDERS}" alt="" class="nav-icon" />
          <span class="nav-lbl">Orders (Better)</span>
        </button>
        <button type="button" class="nav-btn" aria-label="Medication (Better)">
          <img src="${ICO_MEDICATION}" alt="" class="nav-icon" />
          <span class="nav-lbl">Medic...</span>
        </button>
        <button type="button" class="nav-btn" aria-label="MedStandards">
          <img src="${ICO_MEDSTANDARDS}" alt="" class="nav-icon" />
          <span class="nav-lbl">MedStandards</span>
        </button>
        <button type="button" class="nav-btn" aria-label="Statistics">
          <img src="${ICO_STATISTICS}" alt="" class="nav-icon" />
          <span class="nav-lbl">Statistics</span>
        </button>
      </div>

      <!-- Group 4 (bottom): Help, Settings -->
      <div class="proto-menu-bottom">
        <button type="button" class="nav-btn" aria-label="Help">
          <img src="${ICO_HELP}" alt="" class="nav-icon" />
          <span class="nav-lbl">Help</span>
        </button>
        <button type="button" class="nav-btn"
                [class.nav-btn-active]="activeView === 'settings'"
                (click)="viewChange.emit('settings')" aria-label="Settings"
                [attr.aria-current]="activeView === 'settings' ? 'page' : null">
          <img src="${ICO_SETTINGS}" alt="" class="nav-icon" />
          <span class="nav-lbl">Settings</span>
        </button>
      </div>
    </nav>
  `,
  styles: `
    :host { display: block; flex-shrink: 0; }

    /* .Proto-Menu container — Figma: w-80px, p-8px, rounded-8px, flex-col, space-between */
    .proto-menu {
      width: 80px; flex-shrink: 0;
      display: flex; flex-direction: column; justify-content: space-between;
      height: 100%;
      padding: 8px;
      border-radius: 8px;
      background: transparent;
      overflow-y: auto;
      gap: 0;
    }

    .proto-menu-top {
      display: flex; flex-direction: column; align-items: center; gap: 2px;
    }

    .proto-menu-bottom {
      display: flex; flex-direction: column; align-items: center; gap: 2px;
    }

    /* Divider between groups */
    .nav-divider {
      width: 40px; height: 1px;
      background: #d1d4df;
      margin: 4px 0;
      flex-shrink: 0;
    }

    /* Nav button: icon at top, label at bottom, 64×48px */
    .nav-btn {
      position: relative;
      width: 64px; height: 48px;
      flex-shrink: 0;
      border: none; background: transparent; cursor: pointer;
      border-radius: 8px;
      padding: 0;
      display: flex; flex-direction: column; align-items: center;
      padding-top: 6px; padding-bottom: 6px; gap: 2px;
    }
    .nav-btn:hover { background: #edeeee; }

    /* Active: bg var(--color-secondary, #ddddde) */
    .nav-btn-active { background: #ddddde !important; }
    .nav-btn-active:hover { background: #babbbd !important; }

    /* Icon — always 24×24, centered */
    .nav-icon { width: 24px; height: 24px; object-fit: contain; display: block; flex-shrink: 0; }

    /* Label — 10px Inter Regular, centered, single line, ellipsis */
    .nav-lbl {
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 12px; color: #282c2f;
      text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      width: 100%; max-width: 60px;
    }
  `
})
export class SideNav {
  @Input() activeView: string = 'home';
  @Output() viewChange = new EventEmitter<string>();
}
