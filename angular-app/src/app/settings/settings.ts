// Settings — Figma node 225:303252 (LOP – Order – Task Management)
// ASSUMPTION: "Menu" button (hamburger) navigates back to the previous view (per PO request).
// ASSUMPTION: Configuration list (Unit1–Unit8, Diabetes) and order chips are mocked in-memory.
// ASSUMPTION: Toggle/numeric states are in-memory only; no persistence.
// ASSUMPTION: "Modules > Orders" breadcrumb is the active module; only Default settings tab has content.
import { Component, Output, EventEmitter, inject, signal } from '@angular/core';
import { NgFor, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { SpineDecorativeBadge, SpineDecorativeChip, SpineToastService } from '@spine/web-theme';
import { OrdersService, OrderTemplate } from '../orders.service';

// Figma asset URLs — node 225:303252
const ICO_HAMBURGER   = 'https://www.figma.com/api/mcp/asset/4dc6d949-f3d7-48fe-9aa4-6920fed07e84';
const ICO_MY_DASH     = 'https://www.figma.com/api/mcp/asset/600c5322-bd2f-4ffa-b3d2-483adda7a55f';
const ICO_USERS       = 'https://www.figma.com/api/mcp/asset/75e11c32-f700-4ff5-9dec-8e55c47303a0';
const ICO_ROLES       = 'https://www.figma.com/api/mcp/asset/b8844df5-518d-46ca-aa5f-d0ede7e95f90';
const ICO_USER_GROUPS = 'https://www.figma.com/api/mcp/asset/4fe29739-139f-4706-902c-f451de188c46';
const ICO_ACCESS      = 'https://www.figma.com/api/mcp/asset/3ec241cc-9b74-46ac-b4bb-dcd4d6425494';
const ICO_ARCHETYPES  = 'https://www.figma.com/api/mcp/asset/8a5eb5b3-5642-48d1-8c21-a5074df4eee7';
const ICO_DASHBOARDS  = 'https://www.figma.com/api/mcp/asset/6d802e34-397e-43c3-817f-c82a256e73ff';
const ICO_MENU_NAV    = 'https://www.figma.com/api/mcp/asset/3cdc7767-7d5a-44f8-9efc-d0fc3ffc95a0';
const ICO_MODULES     = 'https://www.figma.com/api/mcp/asset/c92e2c92-65d9-4246-82cc-b5eef93d4aca';
const ICO_WIDGETS     = 'https://www.figma.com/api/mcp/asset/bd18b7c4-ca1a-43ce-8654-7bd4c57559ce';
const ICO_LOG_REPORTS = 'https://www.figma.com/api/mcp/asset/dd05078e-5a24-4d41-8de5-4b132d526127';
const ICO_HELP_ADM    = 'https://www.figma.com/api/mcp/asset/e05f1ad7-70e1-4865-b6e8-026424262cbe';
const ICO_POPOUT      = 'https://www.figma.com/api/mcp/asset/61fc107d-ed79-4eab-9c83-e1a0e867243f';
const ICO_OVERFLOW    = 'https://www.figma.com/api/mcp/asset/55575a6a-261c-4f63-8e92-7d1f94795597';
const ICO_FILTER      = 'https://www.figma.com/api/mcp/asset/ee4593ab-7848-440d-8e86-a93bc570aa03';
const ICO_GEAR        = 'https://www.figma.com/api/mcp/asset/90aae32b-500e-473e-b510-a1553a4ba614';
const ICO_GLOBE       = 'https://www.figma.com/api/mcp/asset/68a16632-8e2a-4ebb-b3c2-beb1709961ee';

// ── Order Set admin types ─────────────────────────────────────────────────────
interface OsAdminOrder {
  id: string; name: string; recommended: boolean;
  schedule: string; warning: string; billingCode: string;
}
interface OsAdminSection { id: string; name: string; orders: OsAdminOrder[]; }
interface OsAdminSet {
  id: string; name: string; department: string; category: string;
  sections: OsAdminSection[]; lastUpdated: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [NgFor, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault, FormsModule, NgbAccordionModule, NgSelectModule, SpineDecorativeBadge, SpineDecorativeChip],
  providers: [SpineToastService],
  styleUrls: ['../create-order-modal/create-order-modal.scss'],
  template: `
    <!--
      ASSUMPTIONS AND DEFERRALS
      - "Menu" (hamburger) navigates back to previous view.
      - All data (units, toggle states) is mocked; no backend persistence.
      - "Overdue rules" threshold defaults to 48 hours (arbitrary mock value).
      - "Inherited values" table in Unit-specific inheritance section uses hard-coded mock data.
      - Save button shows a browser alert (prototype); no real save occurs.
      - Order mapping tab: all mapping data (order types, system IDs, translations) is mocked in-memory.
      - Order mapping tab: drag-and-drop reordering of mapping entries is not implemented.
      - Order mapping tab: language fields (Finnish, Swedish, Norwegian) are pre-filled mocks; they are not editable via a real translation lookup.
      - Order mapping tab: "Strategy type" dropdown shows mocked numeric options (1/2/3); real strategy definitions are deferred.
      - Billing codes tab: all billing mapping rows are mocked in-memory.
      - Templates tab remains placeholder ("Replace me").
    -->
    <div class="adm-shell">

      <!-- ── Admin left nav ─────────────────────────────────────────────── -->
      <nav class="adm-nav" aria-label="Admin navigation">
        <div class="adm-nav-top">

          <!-- Menu = back button -->
          <button type="button" class="adm-btn" (click)="back.emit()" aria-label="Menu">
            <img [src]="icoHamburger" alt="" class="adm-ico" />
            <span class="adm-lbl">Menu</span>
          </button>

          <button type="button" class="adm-btn" aria-label="My dashboard">
            <img [src]="icoMyDash" alt="" class="adm-ico" />
            <span class="adm-lbl">My dashbo...</span>
          </button>

          <!-- Section: Professional admin -->
          <div class="adm-section-lbl">Professi...</div>
          <button type="button" class="adm-btn" aria-label="Users">
            <img [src]="icoUsers" alt="" class="adm-ico" />
            <span class="adm-lbl">Users</span>
          </button>
          <button type="button" class="adm-btn" aria-label="Roles">
            <img [src]="icoRoles" alt="" class="adm-ico" />
            <span class="adm-lbl">Roles</span>
          </button>
          <button type="button" class="adm-btn" aria-label="User groups">
            <img [src]="icoUserGroups" alt="" class="adm-ico" />
            <span class="adm-lbl">User groups</span>
          </button>
          <button type="button" class="adm-btn" aria-label="Access rights">
            <img [src]="icoAccess" alt="" class="adm-ico" />
            <span class="adm-lbl">Access rights</span>
          </button>

          <!-- Section: System administration -->
          <div class="adm-section-lbl">System ad...</div>
          <button type="button" class="adm-btn" aria-label="Archetypes">
            <img [src]="icoArchetypes" alt="" class="adm-ico" />
            <span class="adm-lbl">Archetypes</span>
          </button>
          <button type="button" class="adm-btn" aria-label="Dashboards">
            <img [src]="icoDashboards" alt="" class="adm-ico" />
            <span class="adm-lbl">Dashboards</span>
          </button>
          <button type="button" class="adm-btn" aria-label="Menu nav">
            <img [src]="icoMenuNav" alt="" class="adm-ico" />
            <span class="adm-lbl">Menu</span>
          </button>
          <!-- Modules: active state -->
          <button type="button" class="adm-btn adm-btn--active" aria-label="Modules" aria-current="page">
            <img [src]="icoModules" alt="" class="adm-ico" />
            <span class="adm-lbl">Modules</span>
          </button>
          <button type="button" class="adm-btn" aria-label="Widgets">
            <img [src]="icoWidgets" alt="" class="adm-ico" />
            <span class="adm-lbl">Widgets</span>
          </button>

          <!-- Section: Reports -->
          <div class="adm-section-lbl">Reports</div>
          <button type="button" class="adm-btn" aria-label="Log reports">
            <img [src]="icoLogReports" alt="" class="adm-ico" />
            <span class="adm-lbl">Log reports</span>
          </button>
        </div>

        <div class="adm-nav-bottom">
          <button type="button" class="adm-btn" aria-label="Help">
            <img [src]="icoHelpAdm" alt="" class="adm-ico" />
            <span class="adm-lbl">Help</span>
          </button>
        </div>
      </nav>

      <!-- ── Main content ──────────────────────────────────────────────── -->
      <div class="adm-main">
        <div class="adm-module-card">

          <!-- Title row: "Modules" H2 + icon buttons -->
          <div class="adm-mod-title-row">
            <h2 class="adm-mod-h2">Modules</h2>
            <div class="adm-mod-actions">
              <button type="button" class="adm-icon-btn" aria-label="Pop out">
                <img [src]="icoPopout" alt="" class="adm-ico24" />
              </button>
              <button type="button" class="adm-icon-btn" aria-label="More options">
                <img [src]="icoOverflow" alt="" class="adm-ico24" />
              </button>
              <button type="button" class="adm-icon-btn" aria-label="Close" (click)="back.emit()">
                <!-- Inline close X SVG -->
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Inner: Orders breadcrumb + tabs + content -->
          <div class="adm-obs-config">

            <!-- "Orders" breadcrumb/dropdown row -->
            <div class="adm-obs-header-row">
              <button type="button" class="adm-breadcrumb-btn" aria-label="Orders module dropdown">
                <span class="adm-breadcrumb-text">Orders</span>
                <!-- chevron-down inline SVG -->
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="adm-chevron-down" aria-hidden="true">
                  <path d="M6 9L12 15L18 9" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>

            <!-- Tabs — custom Spine-styled tab bar -->
            <!-- ASSUMPTION: @spine/web-theme v7 has no SpineTab component; tab bar built with plain HTML + Spine design tokens. -->
            <div class="adm-tab-bar" role="tablist">
              <button type="button" role="tab"
                      class="adm-tab-btn" [class.adm-tab-btn--active]="activeTabId === 'Default settings'"
                      (click)="activeTabId = 'Default settings'"
                      [attr.aria-selected]="activeTabId === 'Default settings'">Default settings</button>
              <button type="button" role="tab"
                      *ngFor="let tab of otherTabs"
                      class="adm-tab-btn" [class.adm-tab-btn--active]="activeTabId === tab"
                      (click)="activeTabId = tab"
                      [attr.aria-selected]="activeTabId === tab">{{ tab }}</button>
            </div>
            <div class="adm-nav-outlet">
              <div *ngIf="activeTabId === 'Default settings'" class="adm-tab-pane">
                  <div class="adm-content-area">

                    <!-- Left: Configurations panel (280px) -->
                    <div class="adm-config-panel">
                      <div class="adm-config-panel-inner">
                        <p class="adm-config-title">Configurations</p>

                        <button type="button" class="adm-new-config-btn">New configuration</button>

                        <div class="adm-search-row">
                          <input class="adm-search-input" placeholder="Search by name" [(ngModel)]="searchQuery" aria-label="Search by name" />
                          <button type="button" class="adm-search-filter-btn" aria-label="Filter">
                            <img [src]="icoFilter" alt="" class="adm-ico24" />
                          </button>
                        </div>

                        <div class="adm-config-list">
                          <div class="adm-list-item adm-list-item--preset">
                            <div class="adm-list-item-text">
                              <span class="adm-list-item-name">Presets by Tieto</span>
                              <span class="adm-list-item-sub">Factory settings</span>
                            </div>
                          </div>
                          <div class="adm-list-item adm-list-item--section-hdr">
                            <span class="adm-list-item-name">Organization</span>
                            <button type="button" class="adm-icon-btn" aria-label="Organization settings">
                              <img [src]="icoGear" alt="" class="adm-ico24" />
                            </button>
                          </div>
                          <div *ngFor="let unit of units; let last = last"
                               class="adm-list-item adm-list-item--unit"
                               [class.adm-list-item--selected]="selectedConfig() === unit"
                               [class.adm-list-item--last]="last"
                               (click)="selectedConfig.set(unit)">
                            <span class="adm-list-item-name">{{ unit }}</span>
                            <button type="button" class="adm-icon-btn" aria-label="{{ unit }} settings" (click)="$event.stopPropagation()">
                              <img [src]="icoGear" alt="" class="adm-ico24" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Vertical divider -->
                    <div class="adm-v-divider" aria-hidden="true"></div>

                    <!-- Right: Configuration detail -->
                    <div class="adm-detail-panel">
                      <p class="adm-detail-heading">Configuration</p>

                      <!-- Basic alternate accordion — 5 sections -->
                      <div ngbAccordion class="adm-detail-accordion">

                        <!-- 1. Order types -->
                        <!-- ASSUMPTION: Order type list, enabled states, and subtype counts are mocked in-memory. Spine web-theme v7 uses Bootstrap .form-check for checkbox styling (no SpineCheckbox component). -->
                        <div ngbAccordionItem [collapsed]="false">
                          <h2 ngbAccordionHeader>
                            <button ngbAccordionToggle class="accordion-button">Order types</button>
                          </h2>
                          <div ngbAccordionCollapse>
                            <div ngbAccordionBody>
                              <ng-template>
                                <div class="adm-section-body">

                                  <p class="adm-helper-text">Select which order types are available for clinicians when creating orders on this unit.</p>

                                  <!-- Search filter -->
                                  <div class="adm-ot-search-row">
                                    <input class="adm-ot-search"
                                           type="text"
                                           placeholder="Search order types…"
                                           [(ngModel)]="orderTypeSearch"
                                           aria-label="Search order types" />
                                  </div>

                                  <!-- Select-all / deselect-all -->
                                  <div class="adm-ot-actions-row">
                                    <button type="button" class="adm-ot-link-btn" (click)="selectAllOrderTypes()">Select all</button>
                                    <span class="adm-ot-divider">·</span>
                                    <button type="button" class="adm-ot-link-btn" (click)="deselectAllOrderTypes()">Deselect all</button>
                                    <span class="adm-ot-count">{{ enabledOrderTypeCount() }} of {{ orderTypes().length }} selected</span>
                                  </div>

                                  <!-- Order type list — Bootstrap .form-check / .form-check-input for Spine-styled checkboxes -->
                                  <div class="adm-ot-list">
                                    <label *ngFor="let ot of filteredOrderTypes()"
                                           class="adm-ot-row"
                                           [class.adm-ot-row--checked]="ot.enabled"
                                           [for]="'ot-' + ot.id">
                                      <input class="form-check-input adm-ot-checkbox"
                                             type="checkbox"
                                             [id]="'ot-' + ot.id"
                                             [checked]="ot.enabled"
                                             (change)="toggleOrderType(ot)" />
                                      <span class="adm-ot-label">
                                        <span class="adm-ot-name">{{ ot.label }}</span>
                                        <span class="adm-ot-sub">{{ ot.subtypes }} subtypes</span>
                                      </span>
                                    </label>
                                  </div>

                                </div>
                              </ng-template>
                            </div>
                          </div>
                        </div>

                        <!-- 2. Overdue rules -->
                        <div ngbAccordionItem [collapsed]="false">
                          <h2 ngbAccordionHeader>
                            <button ngbAccordionToggle class="accordion-button">Overdue rules</button>
                          </h2>
                          <div ngbAccordionCollapse>
                            <div ngbAccordionBody>
                              <ng-template>
                                <div class="adm-section-body">

                                  <!-- Enable overdue tracking toggle -->
                                  <div class="adm-control-row">
                                    <div class="adm-control-info">
                                      <span class="adm-control-label">Enable overdue tracking</span>
                                      <span class="adm-helper-text">Defines when an active order becomes overdue</span>
                                    </div>
                                    <div class="form-check form-switch mb-0">
                                      <input class="form-check-input adm-switch" type="checkbox" role="switch"
                                             id="overdueEnabled"
                                             [ngModel]="overdueEnabled()"
                                             (ngModelChange)="overdueEnabled.set($event)"
                                             aria-label="Enable overdue tracking" />
                                    </div>
                                  </div>

                                  <!-- Threshold: number + unit -->
                                  <div class="adm-control-row" [class.adm-disabled-area]="!overdueEnabled()">
                                    <label class="adm-control-label" for="overdueAmount">Mark order as overdue after</label>
                                    <div class="adm-input-unit-row">
                                      <input id="overdueAmount" type="number" class="form-control adm-num-input"
                                             [ngModel]="overdueAmount()"
                                             (ngModelChange)="overdueAmount.set(+$event)"
                                             min="1" max="999"
                                             [attr.disabled]="!overdueEnabled() ? '' : null" />
                                      <select class="form-select adm-unit-select"
                                              [ngModel]="overdueUnit()"
                                              (ngModelChange)="overdueUnit.set($event)"
                                              [attr.disabled]="!overdueEnabled() ? '' : null">
                                        <option value="hours">hours</option>
                                        <option value="days">days</option>
                                      </select>
                                    </div>
                                  </div>

                                </div>
                              </ng-template>
                            </div>
                          </div>
                        </div>

                        <!-- 3. Order sets -->
                        <div ngbAccordionItem [collapsed]="false">
                          <h2 ngbAccordionHeader>
                            <button ngbAccordionToggle class="accordion-button">Order sets</button>
                          </h2>
                          <div ngbAccordionCollapse>
                            <div ngbAccordionBody>
                              <ng-template>
                                <div class="adm-section-body">

                                  <div class="adm-control-row">
                                    <div class="adm-control-info">
                                      <span class="adm-control-label">Allow order sets</span>
                                      <span class="adm-helper-text">Enable grouping multiple orders into predefined sets</span>
                                    </div>
                                    <div class="form-check form-switch mb-0">
                                      <input class="form-check-input adm-switch" type="checkbox" role="switch"
                                             id="orderSetsEnabled"
                                             [ngModel]="orderSetsEnabled()"
                                             (ngModelChange)="orderSetsEnabled.set($event)"
                                             aria-label="Allow order sets" />
                                    </div>
                                  </div>

                                  <!-- Info banner when disabled -->
                                  <div *ngIf="!orderSetsEnabled()" class="adm-info-banner">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="flex-shrink:0">
                                      <circle cx="12" cy="12" r="10" stroke="#64676a" stroke-width="1.5"/>
                                      <path d="M12 8v4M12 16h.01" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/>
                                    </svg>
                                    Order set controls are disabled when this feature is off.
                                  </div>

                                </div>
                              </ng-template>
                            </div>
                          </div>
                        </div>

                        <!-- 4. Double signing -->
                        <div ngbAccordionItem [collapsed]="false">
                          <h2 ngbAccordionHeader>
                            <button ngbAccordionToggle class="accordion-button">Double signing</button>
                          </h2>
                          <div ngbAccordionCollapse>
                            <div ngbAccordionBody>
                              <ng-template>
                                <div class="adm-section-body">

                                  <div class="adm-control-row">
                                    <div class="adm-control-info">
                                      <span class="adm-control-label">Require double signing for orders</span>
                                      <span class="adm-helper-text">Second confirmation required before order completion</span>
                                    </div>
                                    <div class="form-check form-switch mb-0">
                                      <input class="form-check-input adm-switch" type="checkbox" role="switch"
                                             id="doubleSignEnabled"
                                             [ngModel]="doubleSignEnabled()"
                                             (ngModelChange)="doubleSignEnabled.set($event)"
                                             aria-label="Require double signing for orders" />
                                    </div>
                                  </div>

                                  <!-- Scope selector — only shown when enabled -->
                                  <div *ngIf="doubleSignEnabled()" class="adm-field-group">
                                    <label class="adm-field-label adm-field-label--sm" for="doubleSignScope">Applies to</label>
                                    <select id="doubleSignScope" class="form-select adm-select-md"
                                            [ngModel]="doubleSignScope()"
                                            (ngModelChange)="doubleSignScope.set($event)">
                                      <option value="all">Required for all orders</option>
                                      <option value="selected">Required for selected order types only</option>
                                    </select>
                                  </div>

                                </div>
                              </ng-template>
                            </div>
                          </div>
                        </div>

                        <!-- 5. Unit-specific inheritance -->
                        <div ngbAccordionItem [collapsed]="false">
                          <h2 ngbAccordionHeader>
                            <button ngbAccordionToggle class="accordion-button">Unit-specific inheritance</button>
                          </h2>
                          <div ngbAccordionCollapse>
                            <div ngbAccordionBody>
                              <ng-template>
                                <div class="adm-section-body">

                                  <!-- Hierarchy breadcrumb -->
                                  <div class="adm-hierarchy-row">
                                    <span class="adm-hierarchy-node">Organization defaults</span>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                      <path d="M5 12h14M13 6l6 6-6 6" stroke="#86888b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                    <span class="adm-hierarchy-node">Unit defaults</span>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                      <path d="M5 12h14M13 6l6 6-6 6" stroke="#86888b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                    <span class="adm-hierarchy-node adm-hierarchy-node--active">User overrides</span>
                                  </div>

                                  <!-- Inherit toggle -->
                                  <div class="adm-control-row">
                                    <div class="adm-control-info">
                                      <span class="adm-control-label">Inherit settings from parent organization</span>
                                    </div>
                                    <div class="form-check form-switch mb-0">
                                      <input class="form-check-input adm-switch" type="checkbox" role="switch"
                                             id="inheritFromOrg"
                                             [ngModel]="inheritFromOrg()"
                                             (ngModelChange)="inheritFromOrg.set($event)"
                                             aria-label="Inherit settings from parent organization" />
                                    </div>
                                  </div>

                                  <!-- Legend — Spine DecorativeBadge -->
                                  <div class="adm-inherit-status-row">
                                    <span spineDecorativeBadge color="warm-gray">Inherited</span>
                                    <span spineDecorativeBadge color="vintage">Overridden</span>
                                    <span spineDecorativeBadge color="sky">Locally configured</span>
                                  </div>

                                  <!-- Inherited values read-only table -->
                                  <div *ngIf="inheritFromOrg()" class="adm-inherited-values">
                                    <div class="adm-inherited-row">
                                      <span class="adm-inherited-key">Overdue tracking</span>
                                      <span class="adm-inherited-val">Enabled – after 48 hours</span>
                                    </div>
                                    <div class="adm-inherited-row">
                                      <span class="adm-inherited-key">Order sets</span>
                                      <span class="adm-inherited-val">Allowed</span>
                                    </div>
                                    <div class="adm-inherited-row">
                                      <span class="adm-inherited-key">Double signing</span>
                                      <span class="adm-inherited-val">Not required</span>
                                    </div>
                                  </div>

                                </div>
                              </ng-template>
                            </div>
                          </div>
                        </div>


                      </div><!-- /ngbAccordion -->

                      <!-- Save / Cancel actions -->
                      <div class="adm-detail-actions">
                        <button type="button" class="btn btn-secondary btn-sm" (click)="cancelSettings()">Cancel</button>
                        <button type="button" class="btn btn-primary btn-sm" (click)="saveSettings()">Save</button>
                      </div>

                    </div><!-- /adm-detail-panel -->
                  </div><!-- /adm-content-area -->
              </div><!-- /adm-tab-pane Default settings -->

              <!-- Order mapping tab -->
              <!-- ASSUMPTION: All order type and archetype data is mocked in-memory. -->
              <!-- ASSUMPTION: Language dropdowns for group name show pre-defined options; no live translations. -->
              <!-- ASSUMPTION: Drag-and-drop reordering is visual only (not functional). -->
              <!-- ASSUMPTION: Color picker for graph color is not implemented; value is text-only. -->
              <div *ngIf="activeTabId === 'Order mapping'" class="adm-tab-pane">
                <div class="om-shell">

                  <!-- ── LEFT PANEL ── -->
                  <div class="om-left">
                    <p class="om-intro">This page enables management of order type mappings for the Orders module based on openEHR archetypes or templates (via REST or AQL APIs). In the Modules section, you can define configurations on module and unit level.</p>

                    <div class="om-filter-row">
                      <div class="om-filter-field">
                        <span class="om-filter-label">Filter</span>
                        <div class="om-search-box">
                          <input class="om-search-input" placeholder="Filter by name or id"
                                 [(ngModel)]="omSearch" aria-label="Filter by name or id" />
                          <button type="button" class="om-search-btn" aria-label="Search">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#64676a" stroke-width="1.5"/><path d="M16.5 16.5L21 21" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                          </button>
                        </div>
                      </div>
                      <button type="button" class="om-info-btn" aria-label="Info">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#64676a" stroke-width="1.5"/><path d="M12 8v4M12 16h.01" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                      </button>
                    </div>

                    <!-- Available order types -->
                    <div class="om-section">
                      <div class="om-section-header" (click)="omMappedOpen = !omMappedOpen">
                        <span class="om-section-label">Order types available in Orders</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                             [style.transform]="omMappedOpen ? 'rotate(180deg)' : 'rotate(0deg)'">
                          <path d="M6 9L12 15L18 9" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                      </div>
                      <ng-container *ngIf="omMappedOpen">
                        <div *ngFor="let item of filteredMappedTypes()"
                             class="om-list-item" [class.om-list-item--selected]="omSelected() === item.id"
                             (click)="omSelected.set(item.id)">
                          <div class="om-item-text">
                            <span class="om-item-name">{{ item.label }}</span>
                            <span class="om-item-code">{{ item.code }}</span>
                          </div>
                          <button type="button" class="adm-icon-btn om-item-btn" aria-label="Open externally" (click)="$event.stopPropagation()">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6m0 0v6m0-6L10 14" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                          </button>
                          <button type="button" class="adm-icon-btn om-item-btn" aria-label="Edit" (click)="$event.stopPropagation(); omSelected.set(item.id)">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                          </button>
                        </div>
                      </ng-container>
                    </div>

                    <!-- Not configured order types -->
                    <div class="om-section">
                      <div class="om-section-header" (click)="omUnmappedOpen = !omUnmappedOpen">
                        <span class="om-section-label">Not configured order types</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                             [style.transform]="omUnmappedOpen ? 'rotate(180deg)' : 'rotate(0deg)'">
                          <path d="M6 9L12 15L18 9" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                      </div>
                      <ng-container *ngIf="omUnmappedOpen">
                        <div *ngFor="let item of filteredUnmappedTypes()"
                             class="om-list-item" (click)="omSelected.set(item.id)">
                          <div class="om-item-text">
                            <span class="om-item-name">{{ item.label }}</span>
                            <span class="om-item-code om-item-code--empty">Not configured</span>
                          </div>
                          <button type="button" class="adm-icon-btn om-item-btn" aria-label="Edit" (click)="$event.stopPropagation(); omSelected.set(item.id)">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                          </button>
                        </div>
                      </ng-container>
                    </div>

                    <!-- Add new order type -->
                    <!-- ASSUMPTION: "Add order type" appends a blank entry to the Not configured list; no wizard is implemented. -->
                    <button type="button" class="btn btn-primary btn-sm d-flex align-items-center gap-1 w-100" (click)="addOrderType()">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                      Add order type
                    </button>
                  </div><!-- /om-left -->

                  <div class="adm-v-divider" aria-hidden="true"></div>

                  <!-- ── RIGHT PANEL: archetype configuration ── -->
                  <div class="om-right" *ngIf="omSelectedItem()">

                    <!-- Config header -->
                    <div class="om-config-header">
                      <span class="om-config-title">Archetype configuration</span>
                      <button type="button" class="adm-icon-btn" aria-label="Close" (click)="omSelected.set(null)">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#282c2f" stroke-width="1.5" stroke-linecap="round"/></svg>
                      </button>
                    </div>
                    <p class="om-config-desc">Configure the order types in use for Orders.</p>

                    <!-- Filter + attribute details toggle -->
                    <div class="om-config-filter-row">
                      <div class="om-search-box om-config-search">
                        <input class="om-search-input" placeholder="Filter by attribute name or id"
                               [(ngModel)]="omRightSearch" aria-label="Filter by attribute" />
                        <button type="button" class="om-search-btn" aria-label="Search">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#64676a" stroke-width="1.5"/><path d="M16.5 16.5L21 21" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/></svg>
                        </button>
                      </div>
                      <label class="om-attr-toggle">
                        <div class="form-check form-switch mb-0">
                          <input class="form-check-input adm-switch" type="checkbox" role="switch"
                                 [checked]="omAttributeDetails()"
                                 (change)="omAttributeDetails.update(v => !v)" />
                        </div>
                        <span class="om-attr-toggle-lbl">Attribute details (AQL paths)</span>
                      </label>
                    </div>

                    <!-- Order type group name — 4 language dropdowns -->
                    <div class="om-group-section">
                      <p class="om-group-label">Order type group name</p>
                      <div class="om-lang-row">
                        <div class="om-lang-col">
                          <label class="om-lang-label">English (Default)</label>
                          <select class="form-select om-lang-input">
                            <option *ngFor="let opt of omEnglishOptions" [value]="opt">{{ opt }}</option>
                          </select>
                        </div>
                        <div class="om-lang-col">
                          <label class="om-lang-label">Finnish</label>
                          <input class="form-control om-lang-input" [value]="omSelectedItem()!.translations.fi" />
                        </div>
                        <div class="om-lang-col">
                          <label class="om-lang-label">Swedish</label>
                          <input class="form-control om-lang-input" [value]="omSelectedItem()!.translations.sv" />
                        </div>
                        <div class="om-lang-col">
                          <label class="om-lang-label">Norwegian</label>
                          <input class="form-control om-lang-input" [value]="omSelectedItem()!.translations.no" />
                        </div>
                      </div>
                    </div>

                    <!-- Expandable archetype entries -->
                    <div class="om-mapping-list">
                      <div *ngFor="let entry of omSelectedItem()!.entries" class="om-mapping-card">

                        <!-- Entry row: toggle + name + drag + chevron -->
                        <div class="om-mapping-row" (click)="toggleOmExpand(entry.id)">
                          <div class="form-check form-switch mb-0" (click)="$event.stopPropagation()">
                            <input class="form-check-input adm-switch" type="checkbox" role="switch" [checked]="entry.enabled" />
                          </div>
                          <span class="om-mapping-name">{{ entry.observationId }}</span>
                          <svg class="om-drag-handle" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="5" r="1.5" fill="#86888b"/><circle cx="9" cy="12" r="1.5" fill="#86888b"/><circle cx="9" cy="19" r="1.5" fill="#86888b"/><circle cx="15" cy="5" r="1.5" fill="#86888b"/><circle cx="15" cy="12" r="1.5" fill="#86888b"/><circle cx="15" cy="19" r="1.5" fill="#86888b"/></svg>
                          <svg class="om-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none"
                               [style.transform]="omExpanded().has(entry.id) ? 'rotate(180deg)' : 'rotate(0deg)'">
                            <path d="M6 9L12 15L18 9" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </div>

                        <!-- Expanded body: 3 configuration sections -->
                        <div *ngIf="omExpanded().has(entry.id)" class="om-mapping-body">

                          <!-- ── SECTION 1: Subtype definition ─────────────── -->
                          <div class="om-sblock">
                            <div class="om-sblock-hdr">
                              <span class="om-sblock-title">1 — Subtype definition</span>
                            </div>
                            <div class="om-sblock-body">
                              <div class="om-row-2col">
                                <div class="om-entry-field">
                                  <label class="om-field-label">Subtype name</label>
                                  <input class="form-control om-field-input" [value]="entry.observationId" />
                                </div>
                                <div class="om-entry-field">
                                  <label class="om-field-label">Internal subtype ID</label>
                                  <input class="form-control om-field-input" [value]="entry.internalId" placeholder="e.g. blood_test" />
                                </div>
                              </div>
                              <div class="om-entry-field">
                                <label class="om-field-label">Description</label>
                                <textarea class="form-control om-textarea-input" rows="2" [value]="entry.description" placeholder="Describe this order subtype…"></textarea>
                              </div>
                            </div>
                          </div>

                          <!-- ── SECTION 2: Archetype mapping ──────────────── -->
                          <div class="om-sblock">
                            <div class="om-sblock-hdr">
                              <span class="om-sblock-title">2 — Archetype mapping</span>
                            </div>
                            <div class="om-sblock-body">
                              <div class="om-row-2col">
                                <div class="om-entry-field" style="flex:2">
                                  <label class="om-field-label">Archetype</label>
                                  <input class="form-control om-field-input" [value]="entry.archetypeName" placeholder="openEHR-EHR-OBSERVATION.…" />
                                </div>
                                <div class="om-entry-field">
                                  <label class="om-field-label">Type</label>
                                  <select class="form-select om-field-input">
                                    <option *ngFor="let t of ['OBSERVATION','INSTRUCTION','ACTION','EVALUATION','COMPOSITION']"
                                            [selected]="t === entry.archetypeType">{{ t }}</option>
                                  </select>
                                </div>
                              </div>
                              <div class="om-entry-field">
                                <label class="om-field-label">Archetype node / path</label>
                                <input class="form-control om-field-input" [value]="entry.archetypeNodeId" placeholder="e.g. data[at0001]/events[at0002]" />
                              </div>
                              <!-- Advanced details -->
                              <div>
                                <button type="button" class="om-advanced-toggle" (click)="toggleOmAdvanced(entry.id)">
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                       [style.transform]="omAdvancedOpen().has(entry.id) ? 'rotate(90deg)' : 'rotate(0)'">
                                    <path d="M9 6l6 6-6 6" stroke="#1861f2" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                  </svg>
                                  Advanced details
                                </button>
                                <div *ngIf="omAdvancedOpen().has(entry.id)" class="om-advanced-body">
                                  <div class="om-row-2col">
                                    <div class="om-entry-field">
                                      <label class="om-field-label">Archetype ID</label>
                                      <div class="om-aql-path">{{ entry.archetypeName }}</div>
                                    </div>
                                    <div class="om-entry-field">
                                      <label class="om-field-label">Node ID</label>
                                      <div class="om-aql-path">{{ entry.archetypeNodeId || '—' }}</div>
                                    </div>
                                  </div>
                                  <div class="om-entry-field">
                                    <label class="om-field-label">AQL path</label>
                                    <div class="om-aql-path">{{ entry.aqlPath }}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <!-- ── SECTION 3: Field mappings ──────────────────── -->
                          <div class="om-sblock">
                            <div class="om-sblock-hdr om-sblock-hdr--actions">
                              <span class="om-sblock-title">3 — Field mappings</span>
                              <button type="button" class="btn btn-link btn-sm d-inline-flex align-items-center gap-1" (click)="addFieldMapping(entry.id, $event)">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                Add field
                              </button>
                            </div>
                            <div class="om-sblock-body om-sblock-body--compact">

                              <!-- Each field mapping as a compact nested card -->
                              <ng-container *ngFor="let field of entry.fieldMappings">
                                <div class="om-field-card">

                                  <!-- Field card header -->
                                  <div class="om-field-card-hdr" (click)="toggleOmFieldExpanded(field.id)">
                                    <span spineDecorativeChip [chipId]="'ft-' + field.id" color="slate">{{ omFieldTypeLabel(field.fieldType) }}</span>
                                    <span class="om-field-card-lbl">{{ field.displayLabel }}</span>
                                    <button type="button" class="btn btn-icon btn-sm ms-auto" aria-label="Delete field" (click)="$event.stopPropagation()">
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                                    </button>
                                    <svg class="om-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none"
                                         [style.transform]="omFieldExpanded().has(field.id) ? 'rotate(180deg)' : 'rotate(0)'">
                                      <path d="M6 9L12 15L18 9" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                  </div>

                                  <!-- Field card expanded body -->
                                  <div *ngIf="omFieldExpanded().has(field.id)" class="om-field-card-body">

                                    <!-- A — Basic field settings -->
                                    <div class="om-sblock-inner">
                                      <p class="om-inner-label">A — Basic field settings</p>
                                      <div class="om-row-2col">
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Display label</label>
                                          <input class="form-control om-field-input" [value]="field.displayLabel" />
                                        </div>
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Internal field name</label>
                                          <input class="form-control om-field-input" [value]="field.internalName" />
                                        </div>
                                      </div>
                                      <div class="om-row-2col">
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Placeholder</label>
                                          <input class="form-control om-field-input" [value]="field.placeholder" />
                                        </div>
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Helper text</label>
                                          <input class="form-control om-field-input" [value]="field.helperText" />
                                        </div>
                                      </div>
                                    </div>

                                    <!-- B — Archetype field mapping -->
                                    <div class="om-sblock-inner">
                                      <p class="om-inner-label">B — Archetype field mapping</p>
                                      <div class="om-row-2col">
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Archetype attribute</label>
                                          <input class="form-control om-field-input" [value]="field.archetypeAttribute" placeholder="/data/events/.../items[at0078]" />
                                        </div>
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Mapped node</label>
                                          <div class="om-mapped-node">{{ field.archetypeNodeName || '—' }}</div>
                                        </div>
                                      </div>
                                    </div>

                                    <!-- C — Field type / control -->
                                    <div class="om-sblock-inner">
                                      <p class="om-inner-label">C — Field type / control</p>
                                      <div class="om-entry-field om-entry-field--sm">
                                        <label class="om-field-label">Control type</label>
                                        <select class="form-select om-field-input">
                                          <option *ngFor="let ft of omFieldTypes" [value]="ft.value" [selected]="ft.value === field.fieldType">{{ ft.label }}</option>
                                        </select>
                                      </div>
                                    </div>

                                    <!-- D — Default values -->
                                    <div class="om-sblock-inner">
                                      <p class="om-inner-label">D — Default values</p>
                                      <div class="om-row-2col">
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Default value type</label>
                                          <select class="form-select om-field-input">
                                            <option value="static"    [selected]="field.defaultValueType==='static'">Static</option>
                                            <option value="inherited" [selected]="field.defaultValueType==='inherited'">Inherited from parent</option>
                                            <option value="org"       [selected]="field.defaultValueType==='org'">Organization default</option>
                                            <option value="unit"      [selected]="field.defaultValueType==='unit'">Unit default</option>
                                          </select>
                                        </div>
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Default value</label>
                                          <input class="form-control om-field-input" [value]="field.defaultValue"
                                                 [placeholder]="field.defaultValueType === 'inherited' ? 'Inherited — not editable' : 'Enter default…'" />
                                        </div>
                                      </div>
                                    </div>

                                  </div><!-- /om-field-card-body -->
                                </div><!-- /om-field-card -->
                              </ng-container>

                              <!-- Empty state -->
                              <div *ngIf="!entry.fieldMappings?.length" class="om-no-fields">
                                <span class="om-field-label">No fields configured for this subtype.</span>
                                <button type="button" class="btn btn-primary btn-sm d-inline-flex align-items-center gap-1" (click)="addFieldMapping(entry.id, $event)">
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                  Add first field
                                </button>
                              </div>

                            </div>
                          </div><!-- /om-sblock field mappings -->

                          <!-- ── SECTION 4: Execution sections ──────────────── -->
                          <!-- ASSUMPTION: Execution sections define which archetypes and fields are used to record that an order was carried out. Each section maps to one archetype (e.g. OBSERVATION for results, ACTION for specimen collection). -->
                          <div class="om-sblock">
                            <div class="om-sblock-hdr om-sblock-hdr--actions">
                              <span class="om-sblock-title">4 — Execution sections</span>
                              <button type="button" class="btn btn-link btn-sm d-inline-flex align-items-center gap-1" (click)="addExecSection(entry.id)">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                Add section
                              </button>
                            </div>
                            <div class="om-sblock-body om-sblock-body--compact">

                              <ng-container *ngFor="let sec of (entry.executionSections ?? [])">
                                <div class="om-field-card">

                                  <!-- Section header row -->
                                  <div class="om-field-card-hdr" (click)="toggleOmExecSection(sec.id)">
                                    <span spineDecorativeChip [chipId]="'es-' + sec.id" color="fuchsia">{{ sec.archetypeType }}</span>
                                    <span class="om-field-card-lbl">{{ sec.name }}</span>
                                    <button type="button" class="btn btn-icon btn-sm ms-auto" aria-label="Delete section"
                                            (click)="removeExecSection(entry.id, sec.id, $event)">
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                                    </button>
                                    <svg class="om-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none"
                                         [style.transform]="omExecSectionExpanded().has(sec.id) ? 'rotate(180deg)' : 'rotate(0)'">
                                      <path d="M6 9L12 15L18 9" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                  </div>

                                  <!-- Section expanded body -->
                                  <div *ngIf="omExecSectionExpanded().has(sec.id)" class="om-field-card-body">

                                    <!-- A — Section identity -->
                                    <div class="om-sblock-inner">
                                      <p class="om-inner-label">A — Section identity</p>
                                      <div class="om-row-2col">
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Section name</label>
                                          <input class="form-control om-field-input" [value]="sec.name" placeholder="e.g. Result recording" />
                                        </div>
                                        <div class="om-entry-field">
                                          <label class="om-field-label">Archetype type</label>
                                          <select class="form-select om-field-input">
                                            <option *ngFor="let t of ['OBSERVATION','ACTION','EVALUATION','INSTRUCTION','COMPOSITION']"
                                                    [selected]="t === sec.archetypeType">{{ t }}</option>
                                          </select>
                                        </div>
                                      </div>
                                      <div class="om-entry-field">
                                        <label class="om-field-label">Archetype</label>
                                        <input class="form-control om-field-input" [value]="sec.archetype" placeholder="openEHR-EHR-OBSERVATION.…" />
                                      </div>
                                    </div>

                                    <!-- B — Fields for this section -->
                                    <div class="om-sblock-inner">
                                      <div class="d-flex align-items-center justify-content-between mb-2">
                                        <p class="om-inner-label mb-0">B — Fields</p>
                                        <button type="button" class="btn btn-link btn-sm d-inline-flex align-items-center gap-1"
                                                (click)="addExecField(entry.id, sec.id, $event)">
                                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                          Add field
                                        </button>
                                      </div>

                                      <ng-container *ngFor="let ef of (sec.fields ?? [])">
                                        <div class="om-field-card" style="margin-bottom:6px">
                                          <!-- Field header -->
                                          <div class="om-field-card-hdr" (click)="toggleOmExecField(ef.id)">
                                            <span spineDecorativeChip [chipId]="'eft-' + ef.id" color="slate">{{ omFieldTypeLabel(ef.fieldType) }}</span>
                                            <span class="om-field-card-lbl">{{ ef.displayLabel }}</span>
                                            <span *ngIf="ef.required" spineDecorativeBadge color="fuchsia" style="font-size:10px;margin-left:4px">required</span>
                                            <button type="button" class="btn btn-icon btn-sm ms-auto" aria-label="Delete field"
                                                    (click)="removeExecField(entry.id, sec.id, ef.id, $event)">
                                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                                            </button>
                                            <svg class="om-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none"
                                                 [style.transform]="omExecFieldExpanded().has(ef.id) ? 'rotate(180deg)' : 'rotate(0)'">
                                              <path d="M6 9L12 15L18 9" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                            </svg>
                                          </div>
                                          <!-- Field body -->
                                          <div *ngIf="omExecFieldExpanded().has(ef.id)" class="om-field-card-body">
                                            <div class="om-sblock-inner">
                                              <p class="om-inner-label">A — Field identity</p>
                                              <div class="om-row-2col">
                                                <div class="om-entry-field">
                                                  <label class="om-field-label">Display label</label>
                                                  <input class="form-control om-field-input" [value]="ef.displayLabel" />
                                                </div>
                                                <div class="om-entry-field">
                                                  <label class="om-field-label">Internal field name</label>
                                                  <input class="form-control om-field-input" [value]="ef.internalName" />
                                                </div>
                                              </div>
                                              <div class="om-row-2col">
                                                <div class="om-entry-field">
                                                  <label class="om-field-label">Archetype path (AQL)</label>
                                                  <input class="form-control om-field-input" [value]="ef.archetypePath" placeholder="/data[at0001]/…" />
                                                </div>
                                                <div class="om-entry-field">
                                                  <label class="om-field-label">Control type</label>
                                                  <select class="form-select om-field-input">
                                                    <option *ngFor="let ft of omFieldTypes" [value]="ft.value" [selected]="ft.value === ef.fieldType">{{ ft.label }}</option>
                                                  </select>
                                                </div>
                                              </div>
                                            </div>
                                            <div class="om-sblock-inner">
                                              <p class="om-inner-label">B — Validation</p>
                                              <div class="om-entry-field om-entry-field--sm">
                                                <label class="d-flex align-items-center gap-2 om-field-label" style="cursor:pointer">
                                                  <div class="form-check form-switch mb-0">
                                                    <input class="form-check-input adm-switch" type="checkbox" role="switch" [checked]="ef.required" />
                                                  </div>
                                                  Required field
                                                </label>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </ng-container>

                                      <div *ngIf="!(sec.fields?.length)" class="om-no-fields">
                                        <span class="om-field-label">No fields yet.</span>
                                        <button type="button" class="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                                                (click)="addExecField(entry.id, sec.id, $event)">
                                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                          Add first field
                                        </button>
                                      </div>

                                    </div>
                                  </div><!-- /section expanded body -->

                                </div><!-- /om-field-card (section) -->
                              </ng-container>

                              <div *ngIf="!(entry.executionSections?.length)" class="om-no-fields">
                                <span class="om-field-label">No execution sections configured.</span>
                                <button type="button" class="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                                        (click)="addExecSection(entry.id)">
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                  Add first section
                                </button>
                              </div>

                            </div>
                          </div><!-- /om-sblock execution sections -->

                        </div><!-- /mapping-body -->
                      </div><!-- /mapping-card -->
                    </div><!-- /mapping-list -->

                    <!-- Add subtype button -->
                    <div class="om-add-subtype-row">
                      <button type="button" class="btn btn-secondary btn-sm d-inline-flex align-items-center gap-1" (click)="addSubtype()">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                        Add subtype
                      </button>
                    </div>

                    <!-- Action bar -->
                    <div class="om-action-bar">
                      <button type="button" class="btn btn-primary btn-sm" (click)="saveSettings()">Save</button>
                      <button type="button" class="btn btn-secondary btn-sm" (click)="omSelected.set(null)">Cancel</button>
                      <button type="button" class="btn btn-secondary btn-sm">Reset to default</button>
                      <button type="button" class="btn btn-danger btn-sm" style="margin-left:auto">Delete</button>
                    </div>

                  </div><!-- /om-right -->

                  <!-- Empty state -->
                  <div class="om-right om-right--empty" *ngIf="!omSelectedItem()">
                    <p class="om-empty-text">Select an order type from the list to configure its archetype mapping.</p>
                  </div>

                </div><!-- /om-shell -->
              </div><!-- /Order mapping tab -->


              <!-- Billing codes tab -->
              <div *ngIf="activeTabId === 'Billing codes'" class="adm-tab-pane bc-shell">
                <div class="bc-scroll">
                <p class="bc-intro">Use this page to create clinical tasks and map them to billing codes for your organisation. Select the coding system used in your country, then define each task and assign the appropriate billing code and estimated time.</p>

                <!-- Billing coding system -->
                <div class="bc-section">
                  <p class="bc-section-title">Billing coding system</p>
                  <div class="bc-coding-field">
                    <label class="bc-coding-label">Select coding system</label>
                    <select class="form-select form-select-sm bc-coding-select" [(ngModel)]="bcSystemAustria">
                      <option value="">— None —</option>
                      <option value="leistungskatalog">Leistungskatalog (LKF)</option>
                      <option value="eidgenoss">Ärztliche Leistungen (ÄL)</option>
                      <option value="drg">MEL / DRG Austria</option>
                      <option value="tarmed">TARMED</option>
                      <option value="tarco">TARCO (Tarif chirurgical)</option>
                      <option value="drg_ch">SwissDRG</option>
                      <option value="icd10">ICD-10</option>
                      <option value="snomed">SNOMED CT</option>
                    </select>
                  </div>
                </div>

                <!-- Billing mapping table -->
                <div class="bc-section">
                  <p class="bc-section-title">Billing mapping</p>
                  <table class="bc-table">
                    <thead>
                      <tr>
                        <th class="bc-th bc-th--task">
                          Task
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style="margin-left:4px;flex-shrink:0">
                            <path d="M12 5l-4 6h8l-4-6zM12 19l4-6H8l4 6z" fill="#86888b"/>
                          </svg>
                        </th>
                        <th class="bc-th bc-th--code">Billing code</th>
                        <th class="bc-th bc-th--time">Estimated time</th>
                        <th class="bc-th bc-th--action">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let row of filteredBcRows()" class="bc-tr">
                        <td class="bc-td bc-td--task">
                          <div class="bc-input-wrap">
                            <input class="form-control form-control-sm bc-inline-input" [(ngModel)]="row.task" placeholder="Task name" />
                            <button type="button" class="btn btn-icon btn-sm bc-clear-btn" (click)="clearBcTask(row.id)" aria-label="Clear task">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                            </button>
                          </div>
                        </td>
                        <td class="bc-td bc-td--code">
                          <select class="form-select form-select-sm bc-inline-select" [(ngModel)]="row.billingCode">
                            <option *ngFor="let c of bcCodes" [value]="c">{{ c }}</option>
                          </select>
                        </td>
                        <td class="bc-td bc-td--time">
                          <div class="bc-time-wrap">
                            <input type="number" min="0" class="form-control form-control-sm bc-inline-input bc-time-input" [(ngModel)]="row.estTime" placeholder="—" />
                            <span class="bc-sep">/</span>
                            <select class="form-select form-select-sm bc-unit-sel" [(ngModel)]="row.timeUnit">
                              <option value="min">min</option>
                              <option value="h">h</option>
                              <option value="d">d</option>
                            </select>
                          </div>
                        </td>
                        <td class="bc-td bc-td--action">
                          <div class="bc-action-btns">
                            <button type="button" class="btn btn-icon btn-sm" aria-label="Delete" (click)="removeBcRow(row.id)">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div class="bc-add-row-wrap">
                    <button type="button" class="btn btn-primary btn-sm d-inline-flex align-items-center gap-1" (click)="addBcRow()">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                      Add row
                    </button>
                  </div>
                </div>

                </div><!-- /bc-scroll -->

                <!-- Save / Cancel footer -->
                <div class="om-action-bar">
                  <button type="button" class="btn btn-primary btn-sm" (click)="saveSettings()">Save</button>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="cancelSettings()">Cancel</button>
                </div>

              </div><!-- /Billing codes tab -->

              <!-- Templates tab -->
              <div *ngIf="activeTabId === 'Templates'" class="adm-tab-pane">
                <div class="adm-content-area">

                  <!-- ── Left panel: Templates by type ── -->
                  <div class="adm-config-panel">
                    <div class="adm-config-panel-inner">
                      <p class="adm-config-title">Templates by type</p>

                      <button type="button" class="adm-new-config-btn" (click)="tmplNewTemplate()">New template</button>

                      <div class="adm-search-row">
                        <input class="adm-search-input" placeholder="Search by name"
                               [(ngModel)]="tmplSearch" aria-label="Search templates" />
                        <button type="button" class="adm-search-filter-btn" aria-label="Filter"
                                (click)="tmplFilterClick()">
                          <img [src]="icoFilter" alt="" class="adm-ico24" />
                        </button>
                      </div>

                      <div class="adm-config-list">
                        <!-- All templates -->
                        <div class="adm-list-item adm-list-item--unit"
                             [class.adm-list-item--selected]="tmplSelectedCat() === 'all'"
                             (click)="tmplSelectCat('all')">
                          <span class="adm-list-item-name">All templates ({{ tmplTotalCount() }})</span>
                        </div>

                        <!-- Category entries -->
                        <div *ngFor="let cat of tmplCategories; let last = last"
                             class="adm-list-item adm-list-item--unit tmpl-cat-item"
                             [class.adm-list-item--selected]="tmplSelectedCat() === cat.id"
                             [class.adm-list-item--last]="last"
                             (click)="tmplSelectCat(cat.id)">
                          <span class="adm-list-item-name" style="flex:1;min-width:0">{{ cat.label }}</span>
                          <button type="button" class="adm-icon-btn" [attr.aria-label]="cat.label + ' settings'"
                                  (click)="tmplToggleContextMenu(cat.id, $event)">
                            <img [src]="icoGear" alt="" class="adm-ico24" />
                          </button>
                          <!-- Context menu -->
                          <div *ngIf="tmplContextMenuCat() === cat.id" class="tmpl-ctx-menu">
                            <button type="button" class="tmpl-ctx-item"
                                    (click)="tmplCatAction('rename', cat.id)">Rename</button>
                            <button type="button" class="tmpl-ctx-item tmpl-ctx-item--danger"
                                    (click)="tmplCatAction('delete', cat.id)">Delete</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Vertical divider -->
                  <div class="adm-v-divider" aria-hidden="true"></div>

                  <!-- ── Right panel ── -->
                  <div class="adm-detail-panel tmpl-right-panel">

                    <!-- ── CONFIG VIEW ── -->
                    <ng-container *ngIf="tmplView() === 'config'">

                      <p class="adm-detail-heading">
                        Configuration — {{ tmplSelectedCatLabel() }}
                      </p>

                      <!-- Only show accordion when a specific category is selected -->
                      <ng-container *ngIf="tmplSelectedCat() !== 'all'">

                        <div ngbAccordion class="adm-detail-accordion">

                          <!-- Section 1: Order types -->
                          <div ngbAccordionItem [collapsed]="false">
                            <h2 ngbAccordionHeader>
                              <button ngbAccordionToggle class="accordion-button">Order types</button>
                            </h2>
                            <div ngbAccordionCollapse>
                              <div ngbAccordionBody>
                                <ng-template>
                                  <div class="adm-section-body">
                                    <div class="adm-field-group">
                                      <p class="adm-field-label">Orders available for selection</p>
                                      <div class="adm-chips-row">
                                        <span *ngFor="let ot of tmplCatOrderTypes()" class="adm-chip">
                                          {{ ot }}
                                          <button type="button" class="adm-chip-close"
                                                  aria-label="Remove order type"
                                                  (click)="tmplRemoveOrderType(ot)">
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                              <path d="M9 3L3 9M3 3l6 6" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/>
                                            </svg>
                                          </button>
                                        </span>
                                        <div style="position:relative">
                                          <button type="button" class="adm-chip-add"
                                                  (click)="tmplAddOtOpen.update(v => !v)">+ Add</button>
                                          <div *ngIf="tmplAddOtOpen()" class="tmpl-dropdown">
                                            <div *ngFor="let ot of tmplAvailableOrderTypes()"
                                                 class="tmpl-dropdown-item"
                                                 (mousedown)="$event.preventDefault()"
                                                 (click)="tmplAddOrderType(ot)">{{ ot }}</div>
                                            <div *ngIf="tmplAvailableOrderTypes().length === 0"
                                                 class="tmpl-dropdown-empty">All types added</div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </ng-template>
                              </div>
                            </div>
                          </div>

                          <!-- Section 2: Default settings (graphs) -->
                          <div ngbAccordionItem [collapsed]="false">
                            <h2 ngbAccordionHeader>
                              <button ngbAccordionToggle class="accordion-button">Default settings</button>
                            </h2>
                            <div ngbAccordionCollapse>
                              <div ngbAccordionBody>
                                <ng-template>
                                  <div class="adm-section-body">
                                    <div class="adm-graphs-grid">
                                      <div *ngFor="let g of tmplCatGraphs(); let gi = index" class="adm-graph-col">
                                        <p class="adm-field-label adm-field-label--sm">Show graph {{ gi + 1 }}</p>
                                        <div class="adm-toggle-row">
                                          <button type="button" class="adm-toggle"
                                                  [class.adm-toggle--on]="g.enabled"
                                                  (click)="tmplToggleGraph(gi)">
                                            <span class="adm-toggle-knob"></span>
                                          </button>
                                          <span class="adm-toggle-label">{{ g.enabled ? 'On' : 'Off' }}</span>
                                        </div>
                                        <div class="adm-field-group" [class.adm-field-disabled]="!g.enabled">
                                          <p class="adm-field-label adm-field-label--sm">Archetypes to display in graph</p>
                                          <div class="adm-chips-row">
                                            <span *ngFor="let a of g.archetypes" class="adm-chip">
                                              {{ a }}
                                              <button type="button" class="adm-chip-close"
                                                      [disabled]="!g.enabled"
                                                      (click)="tmplRemoveArchetype(gi, a)">
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                  <path d="M9 3L3 9M3 3l6 6" stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/>
                                                </svg>
                                              </button>
                                            </span>
                                            <div style="position:relative">
                                              <button type="button" class="adm-chip-add"
                                                      [disabled]="!g.enabled || g.archetypes.length >= 10"
                                                      (click)="tmplToggleAddArch(gi)">+ Add</button>
                                              <div *ngIf="tmplAddArchOpenIdx() === gi" class="tmpl-dropdown">
                                                <div *ngFor="let a of tmplAvailableArchetypes(gi)"
                                                     class="tmpl-dropdown-item"
                                                     (mousedown)="$event.preventDefault()"
                                                     (click)="tmplAddArchetype(gi, a)">{{ a }}</div>
                                                <div *ngIf="tmplAvailableArchetypes(gi).length === 0"
                                                     class="tmpl-dropdown-empty">All archetypes added (max 10)</div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                        <div class="adm-field-group" [class.adm-field-disabled]="!g.enabled">
                                          <p class="adm-field-label adm-field-label--sm">Graph name <span class="adm-required">*</span></p>
                                          <input class="adm-input" placeholder="Graph name"
                                                 [disabled]="!g.enabled"
                                                 [value]="g.name"
                                                 (input)="tmplSetGraphName(gi, $any($event.target).value)" />
                                        </div>
                                      </div>
                                    </div>
                                    <p class="adm-note" style="margin-top:14px">
                                      Adding new, editing existing or removing unneeded archetypes can be done by going to
                                      <a href="#" class="adm-note-link" (click)="$event.preventDefault()">Archetypes</a>
                                      in the main menu.
                                    </p>
                                  </div>
                                </ng-template>
                              </div>
                            </div>
                          </div>

                        </div><!-- /accordion -->

                      </ng-container><!-- /not 'all' -->

                      <!-- Template list -->
                      <div class="tmpl-list">
                        <div *ngIf="tmplCatTemplates().length === 0" class="tmpl-empty-state">
                          No templates yet for this category. Use the New template button to create the first one.
                        </div>
                        <div *ngFor="let t of tmplCatTemplates()" class="tmpl-row">
                          <span class="tmpl-row-name">{{ t.name }}</span>
                          <span spineDecorativeBadge color="sky">{{ t.orderType }}</span>
                          <span class="tmpl-row-date">{{ t.lastModified }}</span>
                          <button type="button" class="adm-icon-btn" aria-label="Edit template"
                                  (click)="tmplEditTemplate(t.id)">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                              <path d="M14.05 3.05a1.5 1.5 0 0 1 2.121 2.121L7.5 13.842l-2.5.5.5-2.5 8.55-8.792Z"
                                    stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                          </button>
                          <button type="button" class="adm-icon-btn" aria-label="Delete template"
                                  (click)="tmplConfirmDelete(t.id)">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                              <path d="M3 5h14M8 5V3h4v2M6 5v11a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V5"
                                    stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/>
                            </svg>
                          </button>
                        </div>
                      </div>

                      <!-- Delete confirmation (inline overlay) -->
                      <div *ngIf="tmplDeleteConfirmId()" class="tmpl-confirm-overlay">
                        <div class="tmpl-confirm-box">
                          <p class="tmpl-confirm-title">Delete template?</p>
                          <p class="tmpl-confirm-body">
                            "{{ tmplDeleteConfirmName() }}" will be permanently removed and
                            will no longer appear in the Create order modal. This cannot be undone.
                          </p>
                          <div class="tmpl-confirm-actions">
                            <button type="button" class="tmpl-cancel-btn"
                                    (click)="tmplDeleteConfirmId.set(null)">Cancel</button>
                            <button type="button" class="tmpl-delete-btn"
                                    (click)="tmplExecuteDelete()">Delete</button>
                          </div>
                        </div>
                      </div>

                    </ng-container><!-- /config view -->

                    <!-- ── FORM VIEW ── -->
                    <ng-container *ngIf="tmplView() === 'form'">

                      <!-- Header: same style as modal header row -->
                      <div class="tmpl-form-header">
                        <div>
                          <p class="adm-detail-heading" style="margin:0">
                            {{ tmplEditingId() ? 'Edit template' : 'New template' }}
                          </p>
                          <p class="tmpl-form-subhead">{{ tmplSelectedCatLabel() }}</p>
                        </div>
                        <button type="button" class="btn btn-icon" aria-label="Cancel"
                                (click)="tmplCancelForm()">
                          <span class="icon icon-cancel-large icon-size-2"></span>
                        </button>
                      </div>

                      <div class="tmpl-form-body">

                        <!-- Row 1: Template name | Order type (3-col mirroring create-order row) -->
                        <div class="row g-3 mb-3">

                          <!-- Template name -->
                          <div class="col-4">
                            <label class="form-label com-field-label com-label-required">Template name</label>
                            <input type="text" class="form-control form-control-sm"
                                   placeholder="Template name"
                                   [value]="tmplFormName()"
                                   (input)="tmplFormName.set($any($event.target).value)" />
                          </div>

                          <!-- Order type -->
                          <div class="col-4">
                            <label class="form-label com-field-label com-label-required">Order type</label>
                            <div *ngIf="tmplCatOrderTypesForForm().length === 0" class="tmpl-warn-text mt-1">
                              ⚠ No order types configured for this category yet.
                              Configure them in the Order types section above first.
                            </div>
                            <ng-select *ngIf="tmplCatOrderTypesForForm().length > 0"
                              [items]="tmplCatOrderTypesForForm()"
                              placeholder="Select order type…"
                              [clearable]="true"
                              [searchable]="true"
                              appendTo="body"
                              dropdownPosition="bottom"
                              [ngModel]="tmplFormOrderType()"
                              [ngModelOptions]="{standalone: true}"
                              (ngModelChange)="tmplFormOrderType.set($event ?? '')">
                            </ng-select>
                          </div>

                        </div><!-- /row 1 -->

                        <!-- Row 2: Description | Default schedule (mirrors create-order row 2) -->
                        <div class="row g-3 mb-3">

                          <!-- Description -->
                          <div class="col-4">
                            <label class="form-label com-field-label" for="tmpl-desc">Description</label>
                            <textarea id="tmpl-desc"
                                      class="form-control form-control-sm com-desc-textarea"
                                      placeholder="Description (pre-fills the Description field in Create order)"
                                      [value]="tmplFormDesc()"
                                      (input)="tmplFormDesc.set($any($event.target).value)">
                            </textarea>
                          </div>

                          <!-- Default schedule -->
                          <div class="col-4">
                            <label class="form-label com-field-label">Default schedule</label>
                            <ng-select
                              [items]="tmplFreqOptions"
                              bindLabel="label"
                              bindValue="value"
                              [clearable]="false"
                              [searchable]="false"
                              appendTo="body"
                              dropdownPosition="bottom"
                              [ngModel]="tmplFormSchedule()"
                              [ngModelOptions]="{standalone: true}"
                              (ngModelChange)="tmplFormSchedule.set($event ?? 'no-default')">
                            </ng-select>
                          </div>

                        </div><!-- /row 2 -->

                        <!-- Tasks — exact same structure as create-order-modal -->
                        <div class="mb-3">
                          <div class="mb-2">
                            <span class="com-field-label">Tasks</span>
                          </div>

                          <div class="com-task-table">

                            <!-- Table header -->
                            <div class="com-task-head tmpl-task-head-3col">
                              <span></span><!-- chevron spacer -->
                              <span class="com-th">Task</span>
                              <span class="com-th com-th-badge">Assignee</span>
                              <span class="com-th com-th-badge">Schedule</span>
                              <span></span><!-- delete spacer -->
                            </div>

                            <!-- Empty state -->
                            <div *ngIf="tmplFormTasks().length === 0"
                                 class="com-empty text-body-secondary">
                              No tasks yet — type below to add
                            </div>

                            <!-- Task rows -->
                            <ng-container *ngFor="let task of tmplFormTasks(); let ti = index">

                              <!-- Collapsed row -->
                              <div class="com-task-row tmpl-task-row-3col"
                                   [class.com-task-row-expanded]="task.expanded"
                                   (click)="tmplToggleFormTask(task.id)">

                                <span class="com-task-chevron">
                                  <span class="icon icon-size-1"
                                        [class.icon-angle-arrow-down]="task.expanded"
                                        [class.icon-angle-arrow-right]="!task.expanded">
                                  </span>
                                </span>

                                <span class="com-task-name">{{ task.name }}</span>

                                <!-- Assignee badge -->
                                <span spineDecorativeBadge
                                      [color]="task.assignee ? 'sky' : 'warm-gray'">
                                  {{ task.assignee || '—' }}
                                </span>

                                <!-- Schedule badge -->
                                <span spineDecorativeBadge
                                      [color]="task.freq ? 'sky' : 'warm-gray'">
                                  {{ task.freq || '—' }}
                                </span>

                                <button type="button" class="btn btn-icon btn-sm com-task-del"
                                        aria-label="Remove task"
                                        (click)="tmplDeleteFormTask(ti, $event)">
                                  <span class="icon icon-trash icon-size-2"></span>
                                </button>

                              </div>

                              <!-- Expanded inline editor: 2 columns (Assignee | Schedule) -->
                              <div *ngIf="task.expanded" class="com-task-expand"
                                   (click)="$event.stopPropagation()">
                                <div class="com-task-expand-grid tmpl-expand-2col">

                                  <!-- ASSIGNEE column -->
                                  <div class="com-expand-col">
                                    <div class="com-expand-col-hdr">
                                      <span class="com-editor-label">Assignee</span>
                                    </div>
                                    <div class="com-quick-picks">
                                      <button *ngFor="let q of tmplQuickPicks"
                                              type="button"
                                              spineDecorativeChip
                                              [chipId]="'tp-a-' + task.id + '-' + q"
                                              [color]="task.assignee === q ? 'sky' : 'warm-gray'"
                                              [selected]="task.assignee === q"
                                              [outlined]="false"
                                              [showCloseButton]="false"
                                              mode="button"
                                              (chipClick)="tmplSetFormTaskAssignee(task.id, q)">
                                        {{ q }}
                                      </button>
                                    </div>
                                    <input type="text"
                                           class="form-control form-control-sm mt-2"
                                           placeholder="Or type a name..."
                                           [value]="task.assignee"
                                           (input)="tmplSetFormTaskAssignee(task.id, $any($event.target).value)" />
                                  </div>

                                  <!-- SCHEDULE column -->
                                  <div class="com-expand-col">
                                    <div class="com-expand-col-hdr">
                                      <span class="com-editor-label">Schedule</span>
                                    </div>
                                    <div class="com-freq-pills">
                                      <button *ngFor="let f of tmplTaskFreqs"
                                              type="button"
                                              spineDecorativeChip
                                              [chipId]="'tp-f-' + task.id + '-' + f"
                                              [color]="task.freq === f ? 'sky' : 'warm-gray'"
                                              [selected]="task.freq === f"
                                              [outlined]="false"
                                              [showCloseButton]="false"
                                              mode="button"
                                              (chipClick)="tmplSetFormTaskFreq(task.id, f)">
                                        {{ f }}
                                      </button>
                                    </div>
                                  </div>

                                </div>
                              </div>

                            </ng-container><!-- /task rows -->

                            <!-- Add task input row -->
                            <div class="com-task-add-row">
                              <span class="icon icon-add icon-size-2 text-primary"></span>
                              <input
                                type="text"
                                class="com-task-input"
                                placeholder="Type or select task"
                                [value]="tmplNewTaskTextSig()"
                                (input)="tmplNewTaskTextSig.set($any($event.target).value)"
                                (keydown.enter)="tmplAddFormTask()" />
                              <button *ngIf="tmplNewTaskTextSig()"
                                      type="button" class="btn btn-icon btn-sm"
                                      aria-label="Clear task"
                                      (click)="tmplNewTaskTextSig.set('')">
                                <span class="icon icon-cancel-small icon-size-1"></span>
                              </button>
                              <button type="button" class="btn btn-icon btn-sm"
                                      aria-label="Add task"
                                      (click)="tmplAddFormTask()">
                                <span class="icon icon-angle-arrow-right icon-size-1"></span>
                              </button>
                            </div>

                          </div><!-- /com-task-table -->
                        </div><!-- /tasks -->

                        <!-- Default responsible — exact same structure as create-order-modal -->
                        <div class="mb-3">
                          <div class="d-flex align-items-center gap-3 flex-wrap">
                            <span class="com-field-label com-label-required">Default responsible</span>

                            <div class="d-flex gap-3">
                              <div *ngFor="let k of ['Person', 'Role', 'Unit']" class="form-check mb-0">
                                <input class="form-check-input"
                                       type="radio"
                                       name="tmplRespKind"
                                       [id]="'tmpl-resp-' + k"
                                       [value]="k"
                                       [checked]="tmplFormRespKind() === k"
                                       (change)="tmplFormRespKind.set($any(k)); tmplFormRespValue.set('')" />
                                <label class="form-check-label" [for]="'tmpl-resp-' + k">{{ k }}</label>
                              </div>
                            </div>

                            <!-- Person picker -->
                            <ng-select *ngIf="tmplFormRespKind() === 'Person'"
                              class="com-resp-picker"
                              [items]="tmplPersons"
                              placeholder="Search person..."
                              appendTo="body"
                              dropdownPosition="bottom"
                              [ngModel]="tmplFormRespValue()"
                              [ngModelOptions]="{standalone: true}"
                              (ngModelChange)="tmplFormRespValue.set($event ?? '')">
                            </ng-select>

                            <!-- Role picker -->
                            <ng-select *ngIf="tmplFormRespKind() === 'Role'"
                              class="com-resp-picker"
                              [items]="tmplRoles"
                              [addTag]="true"
                              addTagText="Use: "
                              placeholder="Search or type a role..."
                              appendTo="body"
                              dropdownPosition="bottom"
                              [ngModel]="tmplFormRespValue()"
                              [ngModelOptions]="{standalone: true}"
                              (ngModelChange)="tmplFormRespValue.set($event ?? '')">
                            </ng-select>

                            <!-- Unit picker -->
                            <ng-select *ngIf="tmplFormRespKind() === 'Unit'"
                              class="com-resp-picker"
                              [items]="tmplUnits"
                              [addTag]="true"
                              addTagText="Use: "
                              placeholder="Search or type a unit..."
                              appendTo="body"
                              dropdownPosition="bottom"
                              [ngModel]="tmplFormRespValue()"
                              [ngModelOptions]="{standalone: true}"
                              (ngModelChange)="tmplFormRespValue.set($event ?? '')">
                            </ng-select>

                          </div>
                        </div><!-- /responsible -->

                        <!-- Error message -->
                        <div *ngIf="tmplFormError()" class="tmpl-form-error">
                          {{ tmplFormError() }}
                        </div>

                      </div><!-- /form-body -->

                      <!-- Form footer -->
                      <div class="om-action-bar">
                        <button type="button" class="btn btn-primary btn-sm"
                                [disabled]="!tmplFormName() || !tmplFormOrderType()"
                                (click)="tmplSaveTemplate()">Save</button>
                        <button type="button" class="btn btn-secondary btn-sm" (click)="tmplCancelForm()">Cancel</button>
                        <button type="button" class="btn btn-secondary btn-sm" (click)="tmplResetForm()">Reset to default</button>
                        <button type="button" class="btn btn-danger btn-sm" style="margin-left:auto"
                                *ngIf="tmplEditingId()"
                                (click)="tmplRequestDeleteFromForm()">Delete</button>
                      </div>

                    </ng-container><!-- /form view -->

                  </div><!-- /right panel -->
                </div><!-- /adm-content-area -->
              </div><!-- /Templates tab -->

              <!-- ── Order sets tab ── -->
              <div *ngIf="activeTabId === 'Order sets'" class="adm-tab-pane">
                <div class="adm-obs-config">
                  <div class="adm-module-card">

                    <div class="adm-content-area">

                      <!-- ── Left panel: Order set list ── -->
                      <div class="adm-config-panel">
                        <div class="adm-config-panel-inner">
                          <p class="adm-config-title">Order sets</p>

                          <button type="button" class="adm-new-config-btn" (click)="osaNewSet()">New order set</button>

                          <div class="adm-search-row">
                            <input class="adm-search-input" placeholder="Search by name or dept"
                                   [(ngModel)]="osAdminSearch" aria-label="Search order sets" />
                          </div>

                          <div class="adm-config-list">
                            <div *ngFor="let s of osaFilteredSets(); let last = last"
                                 class="adm-list-item adm-list-item--unit"
                                 [class.adm-list-item--selected]="osAdminSelectedId() === s.id"
                                 [class.adm-list-item--last]="last"
                                 (click)="osaSelectSet(s.id)">
                              <span class="adm-list-item-name" style="flex:1;min-width:0">{{ s.name }}</span>
                              <span spineDecorativeBadge color="lavender">{{ s.department }}</span>
                              <button type="button" class="adm-icon-btn" aria-label="Edit order set"
                                      (click)="osaEditById(s.id); $event.stopPropagation()">
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                  <path d="M14.05 3.05a1.5 1.5 0 0 1 2.121 2.121L7.5 13.842l-2.5.5.5-2.5 8.55-8.792Z"
                                        stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                              </button>
                              <button type="button" class="adm-icon-btn" aria-label="Delete order set"
                                      (click)="osAdminDeleteConfirmId.set(s.id); $event.stopPropagation()">
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                  <path d="M3 5h14M8 5V3h4v2M6 5v11a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V5"
                                        stroke="#64676a" stroke-width="1.5" stroke-linecap="round"/>
                                </svg>
                              </button>
                            </div>
                            <div *ngIf="osaFilteredSets().length === 0" class="tmpl-empty-state">
                              No order sets match your search.
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Vertical divider -->
                      <div class="adm-v-divider" aria-hidden="true"></div>

                      <!-- ── Right panel ── -->
                      <div class="adm-detail-panel tmpl-right-panel">

                        <!-- Empty state when nothing selected -->
                        <ng-container *ngIf="!osAdminSelectedId() && osAdminView() === 'config'">
                          <p class="adm-detail-heading">Order sets</p>
                          <p class="adm-note">Select an order set from the list, or create a new one.</p>
                        </ng-container>

                        <!-- ── CONFIG VIEW ── -->
                        <ng-container *ngIf="osAdminSelectedId() && osAdminView() === 'config'">

                          <p class="adm-detail-heading">{{ osaSelectedSet()?.name }}</p>

                          <div class="osa-meta-row">
                            <span spineDecorativeBadge color="lavender">{{ osaSelectedSet()?.department }}</span>
                            <span spineDecorativeBadge color="sky">{{ osaSelectedSet()?.category }}</span>
                            <span class="tmpl-row-date">Updated {{ osaSelectedSet()?.lastUpdated }}</span>
                          </div>

                          <!-- Sections accordion -->
                          <div ngbAccordion class="adm-detail-accordion mt-3">
                            <div *ngFor="let sec of osaSelectedSet()?.sections"
                                 ngbAccordionItem [collapsed]="false">
                              <h2 ngbAccordionHeader>
                                <button ngbAccordionToggle class="accordion-button">
                                  {{ sec.name }}
                                  <span spineDecorativeBadge color="warm-gray" class="ms-2">{{ sec.orders.length }} orders</span>
                                </button>
                              </h2>
                              <div ngbAccordionCollapse>
                                <div ngbAccordionBody>
                                  <ng-template>
                                    <div class="osa-order-list">
                                      <div *ngFor="let o of sec.orders" class="osa-order-row">
                                        <div class="osa-order-main">
                                          <span class="osa-order-name">{{ o.name }}</span>
                                          <span *ngIf="o.recommended" spineDecorativeBadge color="sky">recommended</span>
                                          <span *ngIf="o.warning" spineDecorativeBadge color="fuchsia">⚠ {{ o.warning }}</span>
                                          <span spineDecorativeBadge color="warm-gray">{{ o.schedule }}</span>
                                          <span *ngIf="o.billingCode" spineDecorativeBadge color="mint">{{ o.billingCode }}</span>
                                        </div>
                                      </div>
                                      <p *ngIf="sec.orders.length === 0" class="tmpl-tasks-empty">No orders in this section.</p>
                                    </div>
                                  </ng-template>
                                </div>
                              </div>
                            </div>
                          </div>

                          <!-- Delete confirm overlay -->
                          <div *ngIf="osAdminDeleteConfirmId()" class="tmpl-confirm-overlay">
                            <div class="tmpl-confirm-box">
                              <p class="tmpl-confirm-title">Delete order set?</p>
                              <p class="tmpl-confirm-body">
                                "{{ osaDeleteConfirmName() }}" will be permanently removed and
                                will no longer appear in the Create order modal. This cannot be undone.
                              </p>
                              <div class="tmpl-confirm-actions">
                                <button type="button" class="tmpl-cancel-btn"
                                        (click)="osAdminDeleteConfirmId.set(null)">Cancel</button>
                                <button type="button" class="tmpl-delete-btn"
                                        (click)="osaExecuteDelete()">Delete</button>
                              </div>
                            </div>
                          </div>

                        </ng-container><!-- /config view -->

                        <!-- ── FORM VIEW ── -->
                        <ng-container *ngIf="osAdminView() === 'form'">

                          <!-- Header -->
                          <div class="tmpl-form-header">
                            <div>
                              <p class="adm-detail-heading" style="margin:0">
                                {{ osAdminEditingId() ? 'Edit order set' : 'New order set' }}
                              </p>
                            </div>
                            <button type="button" class="btn btn-icon" aria-label="Cancel"
                                    (click)="osaCancelForm()">
                              <span class="icon icon-cancel-large icon-size-2"></span>
                            </button>
                          </div>

                          <div class="tmpl-form-body">

                            <!-- Name -->
                            <div class="com-form-section">
                              <label class="com-editor-label">Name <span class="adm-required">*</span></label>
                              <input type="text" class="form-control form-control-sm tmpl-select"
                                     placeholder="e.g. Post-op monitoring"
                                     [value]="osAdminFormName()"
                                     (input)="osAdminFormName.set($any($event.target).value)" />
                            </div>

                            <!-- Department -->
                            <div class="com-form-section">
                              <label class="com-editor-label">Department</label>
                              <input type="text" class="form-control form-control-sm tmpl-select"
                                     placeholder="e.g. Surgery"
                                     [value]="osAdminFormDept()"
                                     (input)="osAdminFormDept.set($any($event.target).value)" />
                            </div>

                            <!-- Category -->
                            <div class="com-form-section">
                              <label class="com-editor-label">Category <span class="adm-required">*</span></label>
                              <ng-select class="tmpl-select"
                                         [items]="osCategories"
                                         [clearable]="false"
                                         [searchable]="false"
                                         appendTo="body"
                                         [ngModel]="osAdminFormCat()"
                                         [ngModelOptions]="{standalone: true}"
                                         (ngModelChange)="osAdminFormCat.set($event)">
                              </ng-select>
                            </div>

                            <!-- Sections -->
                            <div class="com-form-section">
                              <div class="d-flex align-items-center justify-content-between mb-2">
                                <span class="com-editor-label">Sections &amp; orders</span>
                                <button type="button" class="btn btn-outline-secondary btn-sm"
                                        (click)="osaAddSection()">+ Add section</button>
                              </div>

                              <div class="osa-sections-editor">
                                <div *ngFor="let sec of osAdminFormSections(); let si = index"
                                     class="osa-section-block">

                                  <!-- Section header -->
                                  <div class="osa-section-hdr">
                                    <input type="text" class="form-control form-control-sm"
                                           style="flex:1"
                                           placeholder="Section name"
                                           [value]="sec.name"
                                           (input)="osaUpdateSectionName(si, $any($event.target).value)" />
                                    <button type="button" class="btn btn-icon btn-sm" aria-label="Remove section"
                                            (click)="osaRemoveSection(si)">
                                      <span class="icon icon-cancel icon-size-2 text-danger"></span>
                                    </button>
                                  </div>

                                  <!-- Order rows in section -->
                                  <div class="osa-section-orders">
                                    <div *ngFor="let o of sec.orders; let oi = index" class="osa-edit-order-row">
                                      <!-- Name -->
                                      <input type="text" class="form-control form-control-sm"
                                             style="flex:2"
                                             placeholder="Order name"
                                             [value]="o.name"
                                             (input)="osaUpdateOrder(si, oi, 'name', $any($event.target).value)" />
                                      <!-- Schedule -->
                                      <ng-select style="min-width:130px"
                                                 [items]="osScheduleOptions"
                                                 [clearable]="false"
                                                 [searchable]="false"
                                                 appendTo="body"
                                                 [ngModel]="o.schedule"
                                                 [ngModelOptions]="{standalone: true}"
                                                 (ngModelChange)="osaUpdateOrder(si, oi, 'schedule', $event)">
                                      </ng-select>
                                      <!-- Recommended toggle chip -->
                                      <button spineDecorativeChip
                                              [chipId]="'osa-rec-' + sec.id + '-' + o.id"
                                              [color]="o.recommended ? 'sky' : 'warm-gray'"
                                              [selected]="o.recommended"
                                              [outlined]="false"
                                              [showCloseButton]="false"
                                              mode="button"
                                              (chipClick)="osaUpdateOrder(si, oi, 'recommended', !o.recommended)">
                                        {{ o.recommended ? 'Recommended' : 'Optional' }}
                                      </button>
                                      <!-- Warning -->
                                      <input type="text" class="form-control form-control-sm"
                                             style="flex:1"
                                             placeholder="Warning (optional)"
                                             [value]="o.warning"
                                             (input)="osaUpdateOrder(si, oi, 'warning', $any($event.target).value)" />
                                      <!-- Billing -->
                                      <input type="text" class="form-control form-control-sm"
                                             style="width:90px"
                                             placeholder="Billing"
                                             [value]="o.billingCode"
                                             (input)="osaUpdateOrder(si, oi, 'billingCode', $any($event.target).value)" />
                                      <!-- Remove -->
                                      <button type="button" class="btn btn-icon btn-sm" aria-label="Remove order"
                                              (click)="osaRemoveOrder(si, oi)">
                                        <span class="icon icon-cancel icon-size-2 text-danger"></span>
                                      </button>
                                    </div>

                                    <!-- Add order row -->
                                    <div class="tmpl-task-add-row">
                                      <input type="text" class="tmpl-task-input"
                                             placeholder="Add order…"
                                             [value]="osaNewOrderText(si)"
                                             (input)="osaSetNewOrderText(si, $any($event.target).value)"
                                             (keydown.enter)="osaAddOrder(si)" />
                                      <button *ngIf="osaNewOrderText(si)"
                                              type="button" class="btn btn-primary btn-sm"
                                              (click)="osaAddOrder(si)">Add</button>
                                    </div>
                                  </div>

                                </div><!-- /section block -->

                                <p *ngIf="osAdminFormSections().length === 0" class="tmpl-tasks-empty">
                                  No sections yet. Use "Add section" above to add one.
                                </p>
                              </div>
                            </div>

                            <!-- Error -->
                            <p *ngIf="osAdminFormErrorMsg()" class="tmpl-form-error mt-2">
                              {{ osAdminFormErrorMsg() }}
                            </p>

                          </div><!-- /form-body -->

                          <!-- Action bar -->
                          <div class="om-action-bar">
                            <button type="button" class="btn btn-primary btn-sm"
                                    [disabled]="!osAdminFormName()"
                                    (click)="osaSaveSet()">Save</button>
                            <button type="button" class="btn btn-secondary btn-sm" (click)="osaCancelForm()">Cancel</button>
                            <button type="button" class="btn btn-secondary btn-sm" (click)="osaResetForm()">Reset to default</button>
                            <button type="button" class="btn btn-danger btn-sm" style="margin-left:auto"
                                    *ngIf="osAdminEditingId()"
                                    (click)="osAdminDeleteConfirmId.set(osAdminEditingId())">Delete</button>
                          </div>

                        </ng-container><!-- /form view -->

                      </div><!-- /right panel -->
                    </div><!-- /adm-content-area -->

                  </div><!-- /adm-module-card -->
                </div><!-- /adm-obs-config -->
              </div><!-- /Order sets tab -->

            </div><!-- /adm-nav-outlet -->

          </div><!-- /adm-obs-config -->
        </div><!-- /adm-module-card -->
      </div><!-- /adm-main -->
    </div><!-- /adm-shell -->
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; overflow: hidden; min-height: 0; }

    /* ── Shell: full height, flex-row ───────────────────────────── */
    .adm-shell {
      display: flex; flex-direction: row;
      flex: 1; overflow: hidden; min-height: 0;
    }

    /* ── Admin left nav ─────────────────────────────────────────── */
    .adm-nav {
      width: 80px; flex-shrink: 0;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 8px; border-radius: 8px;
      overflow-y: auto; background: transparent;
    }
    .adm-nav-top { display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .adm-nav-bottom { display: flex; flex-direction: column; align-items: center; gap: 2px; }

    .adm-btn {
      width: 64px; height: 48px; flex-shrink: 0;
      border: none; background: transparent; cursor: pointer;
      border-radius: 8px; padding: 6px 0;
      display: flex; flex-direction: column; align-items: center; gap: 2px;
    }
    .adm-btn:hover { background: #edeeee; }
    .adm-btn--active { background: #ddddde !important; }
    .adm-btn--active:hover { background: #babbbd !important; }

    .adm-ico { width: 24px; height: 24px; object-fit: contain; display: block; flex-shrink: 0; }

    .adm-lbl {
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 12px; color: #282c2f; text-align: center;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      width: 100%; max-width: 60px;
    }

    .adm-section-lbl {
      font-family: 'Inter', sans-serif; font-size: 10px; color: #64676a;
      text-align: center; width: 64px; line-height: 16px;
      padding: 4px 0 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }

    /* ── Main content area ──────────────────────────────────────── */
    .adm-main {
      flex: 1; min-width: 0; overflow: hidden;
      padding: 8px 8px 8px 0;
      display: flex; flex-direction: column;
    }

    /* ── Module card ────────────────────────────────────────────── */
    .adm-module-card {
      flex: 1; min-height: 0;
      background: #fff;
      border: 8px solid #fff;
      border-radius: 8px;
      box-shadow: 0 3px 6px rgba(48,52,55,0.05);
      display: flex; flex-direction: column;
      overflow: hidden;
    }

    /* Title row: "Modules" + icons */
    .adm-mod-title-row {
      display: flex; align-items: center; justify-content: space-between;
      height: 32px; padding: 4px 8px; flex-shrink: 0;
    }
    .adm-mod-h2 {
      font-family: 'Inter', sans-serif; font-size: 22px; font-weight: 400;
      line-height: 32px; color: #282c2f; margin: 0; white-space: nowrap;
    }
    .adm-mod-actions { display: flex; align-items: center; gap: 16px; }

    .adm-icon-btn {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; padding: 4px;
      border: none; background: transparent; cursor: pointer;
      border-radius: 6px; flex-shrink: 0;
    }
    .adm-icon-btn:hover { background: #edeeee; }
    .adm-ico24 { width: 24px; height: 24px; object-fit: contain; display: block; }

    /* Inner .Observations configurations */
    .adm-obs-config {
      flex: 1; min-height: 0;
      display: flex; flex-direction: column;
      gap: 8px;
      overflow: hidden;
    }

    /* "Orders" breadcrumb button */
    .adm-obs-header-row { padding: 0 8px; flex-shrink: 0; }
    .adm-breadcrumb-btn {
      display: inline-flex; align-items: center; gap: 4px;
      border: none; background: transparent; cursor: pointer; padding: 0;
    }
    .adm-breadcrumb-text {
      font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 500;
      line-height: 28px; color: #282c2f;
    }
    .adm-chevron-down { width: 24px; height: 24px; flex-shrink: 0; }

    /* Custom Spine-styled tab bar */
    .adm-tab-bar {
      display: flex; flex-direction: row; align-items: flex-end;
      gap: 2px; padding: 0 8px; flex-shrink: 0;
    }
    .adm-tab-btn {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 6px 12px; border: none; background: transparent; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      line-height: 24px; color: #64676a; border-radius: 6px 6px 0 0;
      position: relative;
    }
    .adm-tab-btn::after {
      content: ''; position: absolute; bottom: 0; left: 0; right: 0;
      height: 3px; background: #ddddde; border-radius: 3px 3px 0 0;
    }
    .adm-tab-btn:hover { color: #282c2f; }
    .adm-tab-btn--active { color: #1861f2; font-weight: 500; }
    .adm-tab-btn--active::after { background: #1861f2; }

    /* Tab outlet */
    .adm-nav-outlet {
      flex: 1; min-height: 0;
      overflow: hidden;
      display: flex; flex-direction: column;
    }
    .adm-tab-pane {
      flex: 1; min-height: 0; overflow: hidden;
      display: flex; flex-direction: column;
    }

    /* Tab content area */
    .adm-content-area {
      flex: 1; min-height: 0; overflow: hidden;
      display: flex; flex-direction: row;
      padding: 8px 0 8px 8px;
      gap: 0;
    }

    /* Left: configurations panel */
    .adm-config-panel {
      width: 280px; flex-shrink: 0; overflow-y: auto;
    }
    .adm-config-panel-inner {
      display: flex; flex-direction: column; gap: 16px;
      padding: 8px;
    }
    .adm-config-title {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 500;
      line-height: 24px; color: #282c2f; margin: 0;
    }
    .adm-new-config-btn {
      height: 32px; padding: 1px 9px;
      background: #1861f2; border: 1px solid #1861f2;
      border-radius: 6px; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      line-height: 20px; color: #fff;
      white-space: nowrap;
    }
    .adm-new-config-btn:hover { background: #1251cc; border-color: #1251cc; }

    /* Search */
    .adm-search-row {
      display: flex; align-items: center;
      border: 1px solid #86888b; border-radius: 6px; overflow: hidden;
      height: 32px;
    }
    .adm-search-input {
      flex: 1; border: none; outline: none; padding: 0 8px;
      font-family: 'Inter', sans-serif; font-size: 16px; color: #282c2f;
      background: #fff; height: 100%;
    }
    .adm-search-input::placeholder { color: #a9aaac; }
    .adm-search-filter-btn {
      width: 32px; height: 32px; flex-shrink: 0;
      border: none; background: #edeeee; cursor: pointer;
      display: flex; align-items: center; justify-content: center; padding: 0;
    }
    .adm-search-filter-btn:hover { background: #d1d4df; }

    /* Config list */
    .adm-config-list {
      display: flex; flex-direction: column;
      border-radius: 4px; overflow: hidden;
    }
    .adm-list-item {
      display: flex; align-items: center; gap: 8px;
      min-height: 48px; padding: 8px;
      border-top: 1px solid #cbcccd; border-left: 1px solid #cbcccd; border-right: 1px solid #cbcccd;
    }
    .adm-list-item--last { border-bottom: 1px solid #cbcccd; }
    .adm-list-item--preset { background: #edeeee; cursor: default; }
    .adm-list-item--section-hdr { background: #edeeee; cursor: default; }
    .adm-list-item--unit { background: #fff; cursor: pointer; }
    .adm-list-item--unit:hover { background: #f6f6f7; }
    .adm-list-item--selected { background: #e8edf8 !important; }

    .adm-list-item-text { display: flex; flex-direction: column; gap: 0; flex: 1; min-width: 0; }
    .adm-list-item-name {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 500;
      line-height: 24px; color: #282c2f;
    }
    .adm-list-item-sub {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 20px; color: #282c2f;
    }

    /* Vertical divider */
    .adm-v-divider {
      width: 1px; flex-shrink: 0;
      background: #cbcccd; margin: 0 8px;
      align-self: stretch;
    }

    /* Right: Configuration detail */
    .adm-detail-panel {
      flex: 1; min-width: 0; min-height: 0; overflow-y: auto;
      display: flex; flex-direction: column; gap: 16px;
      padding: 0 8px 16px 8px;
    }
    .adm-detail-heading {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600;
      line-height: 24px; color: #282c2f; margin: 0; flex-shrink: 0;
    }

    /* NgbAccordion layout (font/color overrides are in global styles.scss) */
    .adm-detail-accordion { display: flex; flex-direction: column; gap: 8px; }

    /* Field groups */
    .adm-field-group { display: flex; flex-direction: column; gap: 4px; }
    .adm-field-label {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 500;
      line-height: 24px; color: #282c2f;
    }
    .adm-field-label--sm { font-size: 13px; line-height: 18px; }
    .adm-required { color: #e53e3e; }

    /* Chips */
    .adm-chips-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .adm-chip {
      display: inline-flex; align-items: center; gap: 6px;
      height: 28px; padding: 3px 10px;
      background: #edeeee; border: 1px solid #cbcccd;
      border-radius: 14px;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
    }
    .adm-chip-close {
      display: flex; align-items: center; justify-content: center;
      width: 16px; height: 16px; padding: 0;
      border: none; background: transparent; cursor: pointer; flex-shrink: 0;
    }
    .adm-chip-add {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 3px 10px;
      border: 1px solid #1861f2; background: transparent; border-radius: 14px; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #1861f2;
    }
    .adm-chip-add:hover { background: #edf2ff; }

    /* Graphs grid: 4 columns */
    .adm-graphs-grid {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;
      overflow-x: auto;
    }
    .adm-graph-col {
      display: flex; flex-direction: column; gap: 8px; min-width: 180px;
    }

    /* Input */
    .adm-input {
      flex: 1; height: 32px; padding: 0 8px;
      border: 1px solid #cbcccd; border-radius: 6px;
      background: #fff;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
      outline: none;
    }
    .adm-input:focus { border-color: #1861f2; box-shadow: 0 0 0 2px rgba(24,97,242,0.12); }

    .adm-input-add-row { display: flex; align-items: center; gap: 6px; }
    .adm-add-btn {
      display: inline-flex; align-items: center; gap: 4px;
      height: 32px; padding: 0 8px;
      border: 1px solid #cbcccd; background: #fff; border-radius: 6px; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
      white-space: nowrap; flex-shrink: 0;
    }
    .adm-add-btn:hover { background: #edeeee; }

    /* Toggle */
    .adm-toggle-row { display: flex; align-items: center; gap: 8px; }
    .adm-toggle {
      position: relative; width: 36px; height: 20px;
      border-radius: 10px; border: none;
      background: #cbcccd; cursor: pointer; padding: 0; flex-shrink: 0;
      transition: background 0.18s;
    }
    .adm-toggle--on { background: #1861f2; }
    .adm-toggle-knob {
      position: absolute; top: 2px; left: 2px;
      width: 16px; height: 16px; border-radius: 50%;
      background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.18);
      transition: left 0.18s;
    }
    .adm-toggle--on .adm-toggle-knob { left: 18px; }
    .adm-toggle-label {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
    }

    /* Globe input row */
    .adm-input-globe-row { display: flex; align-items: center; }
    .adm-input-globe-row .adm-input { border-radius: 6px 0 0 6px; }
    .adm-globe-btn {
      width: 32px; height: 32px; flex-shrink: 0;
      border: 1px solid #cbcccd; border-left: none;
      background: #edeeee; cursor: pointer;
      display: flex; align-items: center; justify-content: center; padding: 0;
      border-radius: 0 6px 6px 0;
    }
    .adm-globe-btn:hover { background: #d1d4df; }

    /* Note */
    .adm-note {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #64676a;
      margin: 0; line-height: 20px;
    }
    .adm-note-link { color: #1861f2; text-decoration: none; }
    .adm-note-link:hover { text-decoration: underline; }

    /* Replace me placeholder for non-active tabs */
    .adm-replace-me {
      flex: 1; display: flex; align-items: center; justify-content: center;
      border: 2px dashed #9b59b6; border-radius: 8px; margin: 8px;
    }
    .adm-replace-text {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #9b59b6;
    }

    /* ══ BILLING CODES TAB ══════════════════════════════════════ */
    .bc-shell {
      display: flex; flex-direction: column; overflow: hidden;
    }
    .bc-scroll {
      overflow-y: auto; padding: 20px 24px; flex: 1; display: flex; flex-direction: column; gap: 20px;
    }
    .bc-intro {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
      line-height: 20px; margin: 0; max-width: 460px;
    }
    .bc-section { display: flex; flex-direction: column; gap: 10px; }
    .bc-section-title {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600;
      color: #282c2f; margin: 0;
    }
    /* Search row */
    .bc-filter-row { display: flex; align-items: center; gap: 8px; }
    .bc-search-box {
      display: flex; align-items: center; border: 1px solid #cbcccd;
      border-radius: 6px; background: #fff; height: 32px; width: 280px;
    }
    .bc-search-input {
      flex: 1; border: none; outline: none; padding: 0 8px;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      background: transparent;
    }
    .bc-search-input::placeholder { color: #cbcccd; }
    .bc-search-btn {
      display: inline-flex; align-items: center; justify-content: center;
      background: none; border: none; padding: 4px 6px; cursor: pointer; flex-shrink: 0;
    }
    .bc-info-btn {
      display: inline-flex; align-items: center; justify-content: center;
      background: none; border: none; padding: 4px; border-radius: 6px; cursor: pointer;
    }
    .bc-info-btn:hover { background: #edeeee; }
    /* Table */
    .bc-table {
      width: auto; border-collapse: collapse;
      border: 1px solid #cbcccd; border-radius: 8px; overflow: hidden;
    }
    .bc-th {
      padding: 8px 12px; background: #f6f6f7; text-align: left;
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
      color: #282c2f; border-bottom: 1px solid #cbcccd; white-space: nowrap;
    }
    .bc-th--task { display: flex; align-items: center; min-width: 180px; }
    .bc-th--code { min-width: 140px; }
    .bc-th--time { min-width: 200px; }
    .bc-th--action { min-width: 80px; }
    .bc-tr { border-bottom: 1px solid #edeeee; }
    .bc-tr:last-child { border-bottom: none; }
    .bc-tr:nth-child(odd)  td { background: #ffffff; }
    .bc-tr:nth-child(even) td { background: #f6f6f7; }
    .bc-td { padding: 6px 8px; vertical-align: middle; }
    .bc-td--task { min-width: 180px; }
    .bc-td--code { min-width: 140px; }
    .bc-td--time { min-width: 200px; }
    .bc-td--action { min-width: 80px; }
    /* Task input + clear button */
    .bc-input-wrap {
      display: flex; align-items: center; border: 1px solid #cbcccd;
      border-radius: 6px; background: #fff; overflow: hidden; height: 30px;
    }
    .bc-inline-input {
      border: none !important; box-shadow: none !important;
      border-radius: 0 !important; flex: 1; min-width: 0;
      font-size: 13px !important; height: 28px !important; padding: 2px 8px !important;
    }
    .bc-clear-btn { flex-shrink: 0; border-radius: 0 !important; border: none !important; }
    .bc-inline-select {
      font-size: 13px !important; height: 30px !important; padding: 2px 28px 2px 8px !important;
    }
    /* Estimated time: input + sep + unit dropdown */
    .bc-time-wrap { display: flex; align-items: center; gap: 4px; }
    .bc-time-input {
      max-width: 90px;
      border: 1px solid #cbcccd !important;
      border-radius: 4px !important;
      box-shadow: none !important;
    }
    .bc-sep {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a; flex-shrink: 0;
    }
    .bc-unit-sel { max-width: 72px; }
    /* Action buttons */
    .bc-action-btns { display: flex; align-items: center; gap: 2px; }
    /* Add row */
    .bc-add-row-wrap { padding: 8px 0 0; }
    /* Country coding system selects */
    .bc-coding-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .bc-coding-field { display: flex; flex-direction: column; gap: 4px; min-width: 220px; }
    .bc-coding-label {
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
      color: #282c2f; display: flex; align-items: center; gap: 6px;
    }
    .bc-flag { font-size: 16px; line-height: 1; }
    .bc-coding-select { max-width: 260px; font-size: 13px !important; }

    /* (NgbNav .tab-content wrappers removed; custom .adm-tab-pane used instead) */

    /* ── Sections (accordion body layout) ─────────────────────── */
    .adm-section-body { display: flex; flex-direction: column; gap: 14px; }

    /* Control row: label+helper on left, toggle on right */
    .adm-control-row {
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 16px; min-height: 32px;
    }
    .adm-control-info { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
    .adm-control-label {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      line-height: 20px; color: #282c2f;
    }
    .adm-helper-text {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
      line-height: 18px;
    }

    /* Bootstrap form-switch size tweak to match existing toggle scale */
    .adm-switch { width: 36px !important; height: 20px !important; cursor: pointer; margin-top: 0 !important; }

    /* Number + unit selector row */
    .adm-input-unit-row { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .adm-num-input { width: 80px !important; text-align: right; height: 32px; padding: 0 8px; font-size: 14px; }
    .adm-unit-select { width: 100px !important; height: 32px; font-size: 14px; padding: 0 28px 0 8px; }

    /* Select (medium width) used for double signing scope */
    .adm-select-md { max-width: 320px; height: 32px; font-size: 14px; padding: 0 28px 0 8px; }

    /* Greyed-out disabled area */
    .adm-disabled-area { opacity: 0.45; pointer-events: none; }

    /* Inline info banner */
    .adm-info-banner {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 12px;
      background: #f6f6f7; border: 1px solid #cbcccd; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
    }

    /* Hierarchy breadcrumb nodes */
    .adm-hierarchy-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .adm-hierarchy-node {
      display: inline-flex; align-items: center; height: 26px; padding: 0 10px;
      background: #edeeee; border: 1px solid #cbcccd; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
    }
    .adm-hierarchy-node--active { background: #e8edf8; border-color: #1861f2; color: #1861f2; font-weight: 500; }

    /* Status legend — SpineDecorativeBadge replaces colored dots */
    .adm-inherit-status-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

    /* Inherited values read-only table */
    .adm-inherited-values {
      display: flex; flex-direction: column;
      border: 1px solid #cbcccd; border-radius: 6px; overflow: hidden;
    }
    .adm-inherited-row {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 12px; border-bottom: 1px solid #cbcccd; background: #fafafa;
    }
    .adm-inherited-row:last-child { border-bottom: none; }
    .adm-inherited-key {
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
      color: #282c2f; min-width: 130px; flex-shrink: 0;
    }
    .adm-inherited-val {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a; flex: 1;
    }
    /* (adm-badge-inherited/overridden removed; SpineDecorativeBadge used instead) */

    /* ── Order types section ──────────────────────────────────── */
    .adm-ot-search-row { display: flex; }
    .adm-ot-search {
      flex: 1; height: 32px; padding: 0 10px;
      border: 1px solid #cbcccd; border-radius: 6px; outline: none;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
      background: #fff;
    }
    .adm-ot-search::placeholder { color: #a9aaac; }
    .adm-ot-search:focus { border-color: #1861f2; box-shadow: 0 0 0 2px rgba(24,97,242,0.12); }

    .adm-ot-actions-row {
      display: flex; align-items: center; gap: 6px;
      font-family: 'Inter', sans-serif; font-size: 13px;
    }
    .adm-ot-link-btn {
      background: none; border: none; padding: 0; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 13px;
      color: #1861f2; text-decoration: underline;
    }
    .adm-ot-link-btn:hover { color: #1251cc; }
    .adm-ot-divider { color: #cbcccd; }
    .adm-ot-count { margin-left: auto; color: #64676a; font-size: 12px; }

    .adm-ot-list {
      display: flex; flex-direction: column;
      border: 1px solid #cbcccd; border-radius: 6px; overflow: hidden;
      max-height: 440px; overflow-y: auto;
    }
    /* Order type rows — label is the flex container, checkbox floats reset */
    .adm-ot-row {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; cursor: pointer;
      border-bottom: 1px solid #edeeee;
      background: #fafafa;
      transition: background 0.1s;
      margin-bottom: 0;
    }
    .adm-ot-row:last-child { border-bottom: none; }
    .adm-ot-row:hover { background: #f6f6f7; }
    .adm-ot-row--checked { background: #fff; }
    .adm-ot-checkbox {
      float: none !important;
      margin: 0 !important;
      flex-shrink: 0;
      cursor: pointer;
    }
    .adm-ot-label {
      display: flex; flex-direction: column; gap: 1px;
      flex: 1; min-width: 0; cursor: pointer; margin-bottom: 0;
    }
    .adm-ot-name {
      font-family: 'Inter', sans-serif; font-size: 14px;
      font-weight: 400; color: #282c2f; line-height: 20px;
    }
    .adm-ot-sub {
      font-family: 'Inter', sans-serif; font-size: 12px;
      color: #86888b; line-height: 16px;
    }

    /* Save / Cancel actions footer */
    .adm-detail-actions {
      display: flex; justify-content: flex-end; align-items: center;
      gap: 8px; padding: 8px 0 0; flex-shrink: 0;
    }

    /* ── Vertical divider between panels ─────────────────────── */
    .adm-v-divider {
      width: 1px; background: #cbcccd; flex-shrink: 0; align-self: stretch; margin: 0;
    }

    /* ── Generic icon button ────────────────────────────────────── */
    .adm-icon-btn {
      display: inline-flex; align-items: center; justify-content: center;
      background: none; border: none; padding: 4px; border-radius: 6px;
      cursor: pointer; color: #64676a; flex-shrink: 0;
    }
    .adm-icon-btn:hover { background: #edeeee; }

    /* ══ ORDER MAPPING TAB ══════════════════════════════════════ */

    .om-shell {
      flex: 1; min-height: 0; display: flex; flex-direction: row; overflow: hidden;
    }

    /* ── LEFT PANEL ─────────────────────────────────────────── */
    .om-left {
      width: 320px; flex-shrink: 0; display: flex; flex-direction: column;
      gap: 12px; padding: 16px 12px; overflow-y: auto; background: #f6f6f7;
    }
    .om-intro {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
      line-height: 20px; margin: 0;
    }
    .om-filter-row {
      display: flex; align-items: flex-end; gap: 6px;
    }
    .om-filter-field {
      display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0;
    }
    .om-filter-label {
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
      color: #282c2f; line-height: 20px;
    }
    .om-search-box {
      display: flex; align-items: center; border: 1px solid #cbcccd;
      border-radius: 6px; overflow: hidden; background: #fff; height: 32px;
    }
    .om-search-input {
      flex: 1; border: none; outline: none; padding: 0 8px;
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
      background: transparent; min-width: 0;
    }
    .om-search-input::placeholder { color: #cbcccd; }
    .om-search-btn {
      display: inline-flex; align-items: center; justify-content: center;
      background: none; border: none; padding: 4px 6px; cursor: pointer; flex-shrink: 0;
    }
    .om-info-btn {
      display: inline-flex; align-items: center; justify-content: center;
      background: none; border: none; padding: 4px; border-radius: 6px; cursor: pointer;
    }
    .om-info-btn:hover { background: #edeeee; }
    .om-section {
      display: flex; flex-direction: column; border: 1px solid #cbcccd;
      border-radius: 8px; overflow: hidden;
    }
    .om-section-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 12px; background: #edeeee; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500; color: #282c2f;
      flex-shrink: 0; gap: 8px; user-select: none;
    }
    .om-section-header:hover { background: #e2e3e4; }
    .om-section-label { flex: 1; min-width: 0; }
    .om-list-item {
      display: flex; align-items: center; gap: 6px; padding: 8px 10px;
      cursor: pointer; border-top: 1px solid #edeeee; background: #fafafa;
      transition: background 0.1s;
    }
    .om-list-item:hover { background: #f0f0f2; }
    .om-list-item--selected { background: #e2edf8 !important; }
    .om-item-text {
      flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px;
    }
    .om-item-name {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #282c2f;
      line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .om-item-code {
      font-family: 'Inter', sans-serif; font-size: 11px; color: #64676a;
      line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .om-item-code--empty { color: #cbcccd; font-style: italic; }
    .om-item-btn { padding: 2px; flex-shrink: 0; }

    /* ── RIGHT PANEL ─────────────────────────────────────────── */
    .om-right {
      flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; background: #fff;
    }
    .om-right--empty { align-items: center; justify-content: center; }
    .om-empty-text {
      font-family: 'Inter', sans-serif; font-size: 14px; color: #86888b;
      text-align: center; padding: 32px;
    }
    .om-config-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 16px 4px; flex-shrink: 0;
    }
    .om-config-title {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600;
      color: #282c2f; line-height: 24px;
    }
    .om-config-desc {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a;
      line-height: 20px; margin: 0 0 8px; padding: 0 16px; flex-shrink: 0;
    }

    /* Config filter row + attribute details toggle */
    .om-config-filter-row {
      display: flex; align-items: center; gap: 16px;
      padding: 0 16px 12px; flex-shrink: 0;
    }
    .om-config-search { flex: 1; min-width: 0; }
    .om-attr-toggle { display: flex; align-items: center; gap: 8px; cursor: pointer; flex-shrink: 0; }
    .om-attr-toggle-lbl {
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f; white-space: nowrap;
    }

    /* Scrollable mapping list */
    .om-mapping-list {
      flex: 1; min-height: 0; overflow-y: auto;
      display: flex; flex-direction: column; gap: 4px;
      padding: 0 16px 8px;
    }
    .om-mapping-card { border: 1px solid #cbcccd; border-radius: 8px; }
    .om-mapping-row {
      display: flex; align-items: center; gap: 10px; padding: 10px 12px;
      cursor: pointer; background: #f6f6f7; user-select: none;
    }
    .om-mapping-row:hover { background: #edeeee; }
    .om-mapping-name {
      flex: 1; min-width: 0; font-family: 'Inter', sans-serif; font-size: 14px;
      font-weight: 500; color: #282c2f; line-height: 20px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .om-drag-handle { flex-shrink: 0; opacity: 0.5; cursor: grab; }
    .om-chevron { flex-shrink: 0; transition: transform 0.15s; }
    .om-mapping-body {
      padding: 14px 16px; background: #f6f6f7;
      display: flex; flex-direction: column; gap: 12px;
      border-top: 1px solid #edeeee; border-radius: 0 0 8px 8px;
    }

    /* Mapping fields row */
    .om-mapping-fields { display: flex; align-items: flex-end; gap: 8px; }
    .om-mapping-field { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
    .om-field-label {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a; line-height: 18px;
    }
    .om-field-input { height: 28px !important; font-size: 13px !important; padding: 2px 8px !important; }
    .om-delete-btn { align-self: flex-end; padding: 4px; }

    /* Language rows */
    .om-group-section { padding: 0 16px 12px; flex-shrink: 0; }
    .om-group-label {
      font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
      color: #282c2f; line-height: 20px; margin: 0 0 8px;
    }
    .om-lang-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .om-lang-row--5col { grid-template-columns: repeat(5, 1fr); }
    .om-lang-col { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .om-lang-label {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a; line-height: 18px;
    }
    .om-lang-input { height: 28px !important; font-size: 13px !important; padding: 2px 8px !important; }

    /* Entry subsections */
    .om-entry-subsection-label {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
      color: #282c2f; line-height: 18px; margin: 0;
    }
    .om-entry-field { display: flex; flex-direction: column; gap: 4px; }
    .om-entry-field--xs { max-width: 90px; }

    /* Display settings row */
    .om-display-row { display: flex; flex-direction: column; gap: 8px; }
    .om-color-chip { display: flex; align-items: center; gap: 6px; }
    .om-color-dot {
      width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0;
      border: 1px solid rgba(0,0,0,0.1);
    }
    .om-color-label { font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a; }
    .om-display-fields-row { display: flex; gap: 12px; align-items: flex-start; }

    /* Primary value / Timestamp row */
    .om-code-row { display: flex; gap: 12px; align-items: flex-start; }

    /* Tooltip fields */
    .om-tooltip-fields-lbl {
      font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
      margin: 0 0 6px; line-height: 18px;
    }
    .om-tooltip-fields-row {
      display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
    }
    .om-add-custom-btn {
      display: inline-flex; align-items: center; gap: 4px;
      background: none; border: 1px solid #1861f2; border-radius: 6px;
      padding: 3px 10px; font-family: 'Inter', sans-serif; font-size: 12px;
      color: #1861f2; cursor: pointer;
    }
    .om-add-custom-btn:hover { background: #f0f4ff; }

    /* AQL path display */
    .om-aql-path {
      font-family: 'Inter Mono', 'Courier New', monospace; font-size: 11px;
      background: #f6f6f7; border: 1px solid #edeeee; border-radius: 4px;
      padding: 6px 8px; color: #64676a; line-height: 18px; word-break: break-all;
    }

    /* ── Section blocks (inside expanded subtype body) ──────── */
    .om-sblock {
      border: 1px solid #e5e5e6; border-radius: 6px;
    }
    .om-sblock-hdr {
      display: flex; align-items: center; padding: 7px 12px;
      background: #f6f6f7; border-bottom: 1px solid #e5e5e6;
    }
    .om-sblock-hdr--actions { justify-content: space-between; }
    .om-sblock-title {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
      color: #282c2f; letter-spacing: 0.01em;
    }
    .om-sblock-body {
      padding: 12px; display: flex; flex-direction: column; gap: 10px;
      background: #fff;
    }
    .om-sblock-body--compact { padding: 8px; gap: 6px; background: #fafafa; }
    .om-textarea-input { font-size: 13px !important; resize: vertical; min-height: 52px; }

    /* 2-column grid row */
    .om-row-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }

    /* Advanced details toggle */
    .om-advanced-toggle {
      display: inline-flex; align-items: center; gap: 5px;
      background: none; border: none; padding: 2px 0; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 12px; color: #1861f2;
    }
    .om-advanced-toggle:hover { text-decoration: underline; }
    .om-advanced-body {
      margin-top: 8px; display: flex; flex-direction: column; gap: 8px;
    }

    /* Field mapping nested cards */
    .om-field-card {
      border: 1px solid #dddde0; border-radius: 6px; background: #fff;
    }
    .om-field-card-hdr {
      display: flex; align-items: center; gap: 8px;
      padding: 7px 10px; background: #f0f0f2; cursor: pointer; user-select: none;
    }
    .om-field-card-hdr:hover { background: #e8e8eb; }
    .om-field-type-badge {
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 500;
      color: #fff; background: #5c6068; border-radius: 3px;
      padding: 1px 6px; white-space: nowrap; flex-shrink: 0;
    }
    .om-field-card-lbl {
      flex: 1; min-width: 0; font-family: 'Inter', sans-serif; font-size: 13px;
      font-weight: 500; color: #282c2f;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .om-field-card-body {
      border-top: 1px solid #dddde0;
      display: flex; flex-direction: column; gap: 0;
    }
    .om-sblock-inner {
      padding: 10px 12px; border-bottom: 1px solid #edeeee;
      display: flex; flex-direction: column; gap: 8px;
    }
    .om-sblock-inner:last-child { border-bottom: none; }
    .om-inner-label {
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 600;
      color: #86888b; text-transform: uppercase; letter-spacing: 0.06em;
      margin: 0 0 4px;
    }
    .om-mapped-node {
      font-family: 'Inter Mono', 'Courier New', monospace; font-size: 12px;
      color: #282c2f; background: #f6f6f7; border: 1px solid #edeeee;
      border-radius: 4px; padding: 4px 8px; min-height: 28px;
      display: flex; align-items: center;
    }
    .om-entry-field--sm { max-width: 220px; }
    .om-no-fields {
      display: flex; align-items: center; justify-content: center; gap: 12px;
      padding: 16px; color: #86888b;
    }

    /* Add field / Add subtype buttons */
    .om-add-field-btn {
      display: inline-flex; align-items: center; gap: 4px;
      background: none; border: 1px solid #1861f2; border-radius: 5px;
      padding: 3px 10px; font-family: 'Inter', sans-serif; font-size: 12px;
      color: #1861f2; cursor: pointer;
    }
    .om-add-field-btn:hover { background: #f0f4ff; }
    .om-add-subtype-row {
      padding: 8px 16px; flex-shrink: 0; border-top: 1px solid #edeeee;
    }
    .om-add-subtype-btn {
      display: inline-flex; align-items: center; gap: 6px;
      background: none; border: 1px dashed #cbcccd; border-radius: 6px;
      padding: 6px 14px; width: 100%; justify-content: center;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a; cursor: pointer;
    }
    .om-add-subtype-btn:hover { border-color: #1861f2; color: #1861f2; background: #f5f8ff; }

    /* ── Action bar ─────────────────────────────────────────── */
    .om-action-bar {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 16px; border-top: 1px solid #edeeee; flex-shrink: 0;
      background: #fff;
    }

    /* ── Templates tab ───────────────────────────────────────── */
    /* 3-column task table override (no billing column) */
    .tmpl-task-head-3col { grid-template-columns: 24px 1fr 140px 140px 32px !important; }
    .tmpl-task-row-3col  { grid-template-columns: 24px 1fr 140px 140px 32px !important; }
    .tmpl-expand-2col    { grid-template-columns: 1fr 1fr !important; }
    .tmpl-cat-item { position: relative; }
    .tmpl-ctx-menu {
      position: absolute; top: 32px; right: 4px; z-index: 200;
      background: #fff; border: 1px solid #dddde0; border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0,0,0,.12); min-width: 140px;
      overflow: hidden;
    }
    .tmpl-ctx-item {
      display: block; width: 100%; padding: 8px 14px;
      background: none; border: none; text-align: left;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      cursor: pointer;
    }
    .tmpl-ctx-item:hover { background: #f5f5f6; }
    .tmpl-ctx-item--danger { color: #bc2426; }
    .tmpl-right-panel { padding: 4px 24px 16px; position: relative; overflow-y: auto; flex: 1; }
    .adm-required { color: #bc2426; }
    .adm-field-disabled { opacity: .45; pointer-events: none; }
    .tmpl-dropdown {
      position: absolute; top: 100%; left: 0; z-index: 200;
      background: #fff; border: 1px solid #dddde0; border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0,0,0,.12); min-width: 180px; max-height: 220px;
      overflow-y: auto; margin-top: 4px;
    }
    .tmpl-dropdown-item {
      padding: 8px 14px; font-family: 'Inter', sans-serif; font-size: 13px;
      color: #282c2f; cursor: pointer;
    }
    .tmpl-dropdown-item:hover { background: #f5f5f6; }
    .tmpl-dropdown-empty {
      padding: 10px 14px; font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a;
    }
    .tmpl-list { margin-top: 20px; border: 1px solid #dddde0; border-radius: 8px; overflow: hidden; }
    .tmpl-row {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 14px; border-bottom: 1px solid #edeeee;
      font-family: 'Inter', sans-serif;
    }
    .tmpl-row:last-child { border-bottom: none; }
    .tmpl-row-name { flex: 1; min-width: 0; font-size: 14px; font-weight: 500; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tmpl-row-date { font-size: 12px; color: #64676a; white-space: nowrap; }
    .tmpl-empty-state { padding: 24px; text-align: center; font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a; }
    .tmpl-confirm-overlay {
      position: absolute; inset: 0; z-index: 300;
      background: rgba(40,44,47,.35); display: flex; align-items: center; justify-content: center;
      border-radius: 8px;
    }
    .tmpl-confirm-box {
      background: #fff; border-radius: 8px; padding: 24px;
      max-width: 420px; width: 100%; box-shadow: 0 8px 24px rgba(0,0,0,.18);
    }
    .tmpl-confirm-title { font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600; color: #282c2f; margin: 0 0 8px; }
    .tmpl-confirm-body { font-family: 'Inter', sans-serif; font-size: 14px; color: #64676a; margin: 0 0 20px; }
    .tmpl-confirm-actions { display: flex; justify-content: flex-end; gap: 8px; }
    .tmpl-cancel-btn {
      padding: 0 16px; height: 32px; border-radius: 6px;
      border: 1px solid #cbcccd; background: #fff;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f; cursor: pointer;
    }
    .tmpl-cancel-btn:hover { background: #f5f5f6; }
    .tmpl-delete-btn {
      padding: 0 16px; height: 32px; border-radius: 6px;
      border: none; background: #bc2426;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #fff; cursor: pointer;
    }
    .tmpl-delete-btn:hover { background: #9e1f21; }
    .tmpl-form-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #dddde0; }
    .tmpl-form-subhead { font-family: 'Inter', sans-serif; font-size: 12px; color: #64676a; margin: 4px 0 0; }
    .tmpl-form-body { display: flex; flex-direction: column; }
    .tmpl-form-footer { margin-top: 24px; display: flex; gap: 8px; }
    .tmpl-save-btn {
      padding: 0 20px; height: 32px; border-radius: 6px;
      border: none; background: #1861f2;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #fff; cursor: pointer;
    }
    .tmpl-save-btn:disabled { opacity: .45; cursor: not-allowed; }
    .tmpl-save-btn:not(:disabled):hover { background: #1453d4; }
    .tmpl-select { max-width: 320px; }
    .tmpl-textarea { width: 100%; resize: vertical; min-height: 72px; font-family: 'Inter', sans-serif; font-size: 13px; }
    .tmpl-warn-text { font-family: 'Inter', sans-serif; font-size: 13px; color: #d9730d; }
    .tmpl-resp-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .tmpl-resp-radio { display: flex; align-items: center; gap: 6px; font-family: 'Inter', sans-serif; font-size: 13px; cursor: pointer; }
    .tmpl-form-error { font-family: 'Inter', sans-serif; font-size: 13px; color: #bc2426; }
    .tmpl-task-table { border: 1px solid #dddde0; border-radius: 8px; overflow: hidden; }
    .tmpl-task-head {
      display: grid; grid-template-columns: 24px 1fr 160px 160px 32px;
      gap: 8px; padding: 8px 12px;
      background: #f5f5f6; border-bottom: 1px solid #dddde0;
    }
    .tmpl-th { font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 600; color: #64676a; text-transform: uppercase; letter-spacing: .04em; }
    .tmpl-tasks-empty { padding: 16px 14px; font-family: 'Inter', sans-serif; font-size: 13px; color: #64676a; }
    .tmpl-task-row {
      display: grid; grid-template-columns: 24px 1fr 160px 160px 32px;
      gap: 8px; padding: 8px 12px; border-bottom: 1px solid #edeeee;
      cursor: pointer; align-items: center;
    }
    .tmpl-task-row:hover { background: #f9f9fa; }
    .tmpl-task-row-expanded { background: #f9f9fa; }
    .tmpl-task-chevron { display: flex; align-items: center; }
    .tmpl-task-name { font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tmpl-task-expand { padding: 12px 14px 16px 14px; border-bottom: 1px solid #edeeee; background: #f9f9fa; }
    .tmpl-expand-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .tmpl-expand-col { display: flex; flex-direction: column; gap: 8px; }
    .tmpl-quick-picks { display: flex; flex-wrap: wrap; gap: 6px; }
    .tmpl-freq-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .tmpl-task-add-row {
      display: flex; align-items: center; gap: 8px; padding: 8px 12px;
      background: #fff;
    }
    .tmpl-task-input {
      flex: 1; height: 28px; border: none; outline: none;
      font-family: 'Inter', sans-serif; font-size: 13px; color: #282c2f;
      background: transparent;
    }
    .tmpl-task-input::placeholder { color: #a8aaac; }

    /* ── Order sets admin tab ──────────────────────────────────── */
    .osa-meta-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
    .osa-order-list { display: flex; flex-direction: column; gap: 0; }
    .osa-order-row { padding: 8px 0; border-bottom: 1px solid #edeeee; }
    .osa-order-row:last-child { border-bottom: none; }
    .osa-order-main { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .osa-order-name { font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500; color: #282c2f; flex: 1; min-width: 120px; }
    .osa-sections-editor { display: flex; flex-direction: column; gap: 16px; }
    .osa-section-block { border: 1px solid #dddde0; border-radius: 8px; overflow: hidden; }
    .osa-section-hdr { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: #f5f5f6; border-bottom: 1px solid #dddde0; }
    .osa-section-orders { display: flex; flex-direction: column; }
    .osa-edit-order-row { display: flex; align-items: center; gap: 6px; padding: 6px 12px; border-bottom: 1px solid #edeeee; flex-wrap: wrap; }
    .osa-edit-order-row:last-child { border-bottom: none; }
  `
})
export class Settings {

// ── Templates tab constants (defined here to avoid top-level pollution) ──────
private static readonly TMPL_CATEGORIES = [
  { id: 'general',   label: 'General' },
  { id: 'lab',       label: 'Lab' },
  { id: 'procedure', label: 'Procedure' },
  { id: 'medication',label: 'Medication' },
  { id: 'nursing',   label: 'Nursing' },
  { id: 'referral',  label: 'Referral' },
  { id: 'radiology', label: 'Radiology' },
] as const;
private static readonly TMPL_ALL_ORDER_TYPES = [
  'General','Laboratory','Radiology','Medication','Procedure',
  'Consultation','Nursing care','Referral','Pathology','Microbiology',
];
private static readonly TMPL_ARCHETYPES = [
  'Blood pressure','Heart rate','SpO2','Temperature','Respiratory rate',
  'Blood glucose','Weight','Pain score','GCS','Fluid balance',
  'Haemoglobin','White blood cells','Platelets','INR','eGFR',
];
private static readonly TMPL_FREQ_OPTIONS = [
  { value: 'no-default', label: 'No default' }, { value: 'Once', label: 'Once' },
  { value: 'Daily', label: 'Daily' }, { value: '2× daily', label: '2× daily' },
  { value: '3× daily', label: '3× daily' }, { value: 'Every 4h', label: 'Every 4h' },
  { value: 'Every 8h', label: 'Every 8h' }, { value: 'Every 12h', label: 'Every 12h' },
  { value: 'Weekly', label: 'Weekly' }, { value: 'If needed', label: 'If needed' },
];
private static readonly TMPL_TASK_FREQS = [
  'Once','Daily','2× daily','3× daily','4× daily',
  'Every 4h','Every 6h','Every 8h','Every 12h','Weekly','If needed',
];
private static readonly OS_CATEGORIES = ['Medications', 'Labs', 'Nursing', 'Surgery'];
private static readonly OS_SCHEDULE_OPTIONS = [
  'Once', 'Daily', '2× daily', '3× daily', '4× daily',
  'Every 4h', 'Every 6h', 'Every 8h', 'Every 12h', 'Weekly', 'If needed',
];
// ASSUMPTION: Initial order sets mirror the 6 sets pre-loaded in Create Order modal.
// ASSUMPTION: Dose-options field omitted from admin form (simplified for prototype).
private static mkInitOsSets(): OsAdminSet[] {
  return [
    { id: 'osa1', name: 'Post-operative monitoring', department: 'Surgery', category: 'Surgery', lastUpdated: '12 Apr 2026',
      sections: [
        { id: 'osa1-labs', name: 'Labs & diagnostics', orders: [
          { id: 'osa1-o1', name: 'CBC with differential', recommended: true, schedule: 'Daily', warning: '', billingCode: '' },
          { id: 'osa1-o2', name: 'Basic metabolic panel', recommended: true, schedule: 'Daily', warning: '', billingCode: '' },
          { id: 'osa1-o3', name: 'Coagulation screen', recommended: false, schedule: 'Once', warning: 'Check bleeding risk', billingCode: '' },
        ]},
        { id: 'osa1-meds', name: 'Medications', orders: [
          { id: 'osa1-o4', name: 'Paracetamol 1g IV', recommended: true, schedule: 'Every 6h', warning: '', billingCode: 'LEP-A4' },
          { id: 'osa1-o5', name: 'Morphine 5mg IV PRN', recommended: true, schedule: 'If needed', warning: 'Check BP first', billingCode: 'LEP-A4' },
        ]},
        { id: 'osa1-nursing', name: 'Nursing orders', orders: [
          { id: 'osa1-o6', name: 'Wound dressing', recommended: true, schedule: 'Daily', warning: '', billingCode: 'LEP-B1' },
          { id: 'osa1-o7', name: 'Fluid balance chart', recommended: true, schedule: 'Daily', warning: '', billingCode: 'LEP-A1' },
          { id: 'osa1-o8', name: 'Neurological observations', recommended: false, schedule: '4× daily', warning: '', billingCode: 'LEP-A5' },
        ]},
      ],
    },
    { id: 'osa2', name: 'Stroke care bundle', department: 'Neurology', category: 'Nursing', lastUpdated: '3 Mar 2026',
      sections: [
        { id: 'osa2-labs', name: 'Labs & diagnostics', orders: [
          { id: 'osa2-o1', name: 'CT head without contrast', recommended: true, schedule: 'Once', warning: '', billingCode: '' },
          { id: 'osa2-o2', name: 'ECG 12-lead', recommended: true, schedule: 'Once', warning: '', billingCode: '' },
        ]},
        { id: 'osa2-meds', name: 'Medications', orders: [
          { id: 'osa2-o3', name: 'Aspirin 300mg PO', recommended: true, schedule: 'Once', warning: 'Contraindicated if haemorrhagic stroke', billingCode: 'LEP-A4' },
          { id: 'osa2-o4', name: 'Atorvastatin 80mg PO', recommended: true, schedule: 'Daily', warning: '', billingCode: 'LEP-A4' },
        ]},
        { id: 'osa2-nursing', name: 'Nursing orders', orders: [
          { id: 'osa2-o5', name: 'Neurological observations', recommended: true, schedule: '2× daily', warning: '', billingCode: 'LEP-A5' },
          { id: 'osa2-o6', name: 'Swallowing assessment', recommended: true, schedule: 'Once', warning: '', billingCode: 'LEP-D1' },
        ]},
      ],
    },
    { id: 'osa4', name: 'Fall prevention protocol', department: 'Nursing', category: 'Nursing', lastUpdated: '15 Jan 2026',
      sections: [
        { id: 'osa4-nursing', name: 'Nursing orders', orders: [
          { id: 'osa4-o1', name: 'Fall risk assessment', recommended: true, schedule: 'Daily', warning: '', billingCode: 'LEP-A3' },
          { id: 'osa4-o2', name: 'Bed rails up', recommended: true, schedule: 'Continuous', warning: '', billingCode: '' },
          { id: 'osa4-o3', name: 'Non-slip footwear', recommended: true, schedule: 'Continuous', warning: '', billingCode: '' },
          { id: 'osa4-o4', name: 'Bed alarm', recommended: false, schedule: 'Continuous', warning: '', billingCode: '' },
        ]},
      ],
    },
    { id: 'osa5', name: 'Pre-operative labs', department: 'Labs', category: 'Labs', lastUpdated: '7 May 2026',
      sections: [
        { id: 'osa5-labs', name: 'Labs & diagnostics', orders: [
          { id: 'osa5-o1', name: 'Full blood count', recommended: true, schedule: 'Once', warning: '', billingCode: '' },
          { id: 'osa5-o2', name: 'Coagulation screen', recommended: true, schedule: 'Once', warning: '', billingCode: '' },
          { id: 'osa5-o3', name: 'Urea & electrolytes', recommended: true, schedule: 'Once', warning: '', billingCode: '' },
          { id: 'osa5-o4', name: 'Group & screen', recommended: true, schedule: 'Once', warning: '', billingCode: '' },
          { id: 'osa5-o5', name: 'ECG 12-lead', recommended: false, schedule: 'Once', warning: '', billingCode: '' },
        ]},
      ],
    },
    { id: 'osa6', name: 'Cardiac observation', department: 'Cardiology', category: 'Nursing', lastUpdated: '1 May 2026',
      sections: [
        { id: 'osa6-mon', name: 'Monitoring', orders: [
          { id: 'osa6-o1', name: 'Continuous ECG monitoring', recommended: true, schedule: 'Continuous', warning: '', billingCode: 'LEP-A1' },
          { id: 'osa6-o2', name: 'BP monitoring', recommended: true, schedule: 'Every 4h', warning: '', billingCode: 'LEP-A1' },
          { id: 'osa6-o3', name: 'O2 saturation monitoring', recommended: true, schedule: 'Continuous', warning: '', billingCode: 'LEP-A1' },
        ]},
        { id: 'osa6-meds', name: 'Medications', orders: [
          { id: 'osa6-o4', name: 'GTN spray PRN', recommended: true, schedule: 'If needed', warning: 'Check BP before use', billingCode: 'LEP-A4' },
          { id: 'osa6-o5', name: 'Aspirin 100mg PO', recommended: false, schedule: 'Daily', warning: '', billingCode: 'LEP-A4' },
        ]},
      ],
    },
  ];
}
private static mkDefaultGraphs() {
  return [1,2,3,4].map(i => ({
    enabled: i === 1,
    archetypes: i === 1 ? ['Blood pressure','Heart rate','Temperature'] : [],
    name: i === 1 ? 'Vital signs' : '',
  }));
}
private static mkInitCatConfig() {
  const m: Record<string, { orderTypes: string[]; graphs: {enabled:boolean; archetypes:string[]; name:string}[] }> = {
    general:   { orderTypes: ['General'], graphs: Settings.mkDefaultGraphs() },
    lab:       { orderTypes: ['Laboratory','Microbiology'], graphs: Settings.mkDefaultGraphs() },
    procedure: { orderTypes: ['Procedure'], graphs: Settings.mkDefaultGraphs() },
    medication:{ orderTypes: ['Medication'], graphs: Settings.mkDefaultGraphs() },
    nursing:   { orderTypes: ['Nursing care'], graphs: Settings.mkDefaultGraphs() },
    referral:  { orderTypes: ['Referral','Consultation'], graphs: Settings.mkDefaultGraphs() },
    radiology: { orderTypes: ['Radiology'], graphs: Settings.mkDefaultGraphs() },
  };
  return m;
}

  @Output() back = new EventEmitter<void>();

  // Icon asset references
  readonly icoHamburger   = ICO_HAMBURGER;
  readonly icoMyDash      = ICO_MY_DASH;
  readonly icoUsers       = ICO_USERS;
  readonly icoRoles       = ICO_ROLES;
  readonly icoUserGroups  = ICO_USER_GROUPS;
  readonly icoAccess      = ICO_ACCESS;
  readonly icoArchetypes  = ICO_ARCHETYPES;
  readonly icoDashboards  = ICO_DASHBOARDS;
  readonly icoMenuNav     = ICO_MENU_NAV;
  readonly icoModules     = ICO_MODULES;
  readonly icoWidgets     = ICO_WIDGETS;
  readonly icoLogReports  = ICO_LOG_REPORTS;
  readonly icoHelpAdm     = ICO_HELP_ADM;
  readonly icoPopout      = ICO_POPOUT;
  readonly icoOverflow    = ICO_OVERFLOW;
  readonly icoFilter      = ICO_FILTER;
  readonly icoGear        = ICO_GEAR;
  readonly icoGlobe       = ICO_GLOBE;

  // Services
  private readonly ordersService = inject(OrdersService);
  private readonly toastSvc = inject(SpineToastService);

  // State
  activeTabId  = 'Default settings';
  selectedConfig = signal<string>('Unit1');
  searchQuery = '';

  readonly otherTabs = ['Order mapping', 'Billing codes', 'Templates', 'Order sets'];
  readonly units = ['Unit1', 'Unit2', 'Unit3', 'Unit4', 'Unit5', 'Diabetes', 'Unit7', 'Unit8'];

  // ── Templates tab state ──────────────────────────────────────────────────
  readonly tmplCategories   = Settings.TMPL_CATEGORIES;
  readonly tmplAllOrderTypes = Settings.TMPL_ALL_ORDER_TYPES;
  readonly tmplArchetypeOptions = Settings.TMPL_ARCHETYPES;
  readonly tmplFreqOptions  = Settings.TMPL_FREQ_OPTIONS;
  readonly tmplTaskFreqs    = Settings.TMPL_TASK_FREQS;
  readonly tmplQuickPicks   = ['Nurse', 'Doctor', 'Dr. Patel', 'Ward nurse', 'Physio'];
  readonly tmplRoles        = ['Nurse', 'Doctor', 'Ward nurse', 'Physiotherapist', 'Resident'];
  readonly tmplPersons      = ['Dr. Anna Eriksson', 'Dr. Marcus Berg', 'Lena Holm', 'Dr. Sofia Lindqvist'];
  readonly tmplUnits        = ['Ward 2A', 'Ward 2B', 'ICU', 'Emergency', 'Outpatient clinic'];

  tmplSelectedCat   = signal<string>('all');
  tmplSearch        = '';
  tmplContextMenuCat = signal<string | null>(null);
  tmplView          = signal<'config' | 'form'>('config');
  tmplEditingId     = signal<string | null>(null);
  tmplDeleteConfirmId = signal<string | null>(null);
  tmplAddOtOpen     = signal(false);
  tmplAddArchOpenIdx = signal<number | null>(null);
  tmplCatConfig     = signal<Record<string, { orderTypes: string[]; graphs: {enabled:boolean; archetypes:string[]; name:string}[] }>>(Settings.mkInitCatConfig());
  tmplFormName      = signal('');
  tmplFormOrderType = signal('General');
  tmplFormDesc      = signal('');
  tmplFormSchedule  = signal('no-default');
  tmplFormTasks     = signal<Array<{id:string; name:string; assignee:string; freq:string; expanded:boolean}>>([]);
  tmplFormRespKind  = signal<'Person' | 'Role' | 'Unit'>('Role');
  tmplFormRespValue = signal('');
  tmplFormErrorMsg  = signal('');
  tmplNewTaskTextSig = signal('');
  private tmplTaskSeq = 0;

  // ── Order Sets admin tab state ────────────────────────────────────────────
  readonly osCategories       = Settings.OS_CATEGORIES;
  readonly osScheduleOptions  = Settings.OS_SCHEDULE_OPTIONS;
  osAdminSets           = signal<OsAdminSet[]>(Settings.mkInitOsSets());
  osAdminView           = signal<'config' | 'form'>('config');
  osAdminSelectedId     = signal<string | null>(null);
  osAdminEditingId      = signal<string | null>(null);
  osAdminSearch         = '';
  osAdminDeleteConfirmId = signal<string | null>(null);
  osAdminFormName       = signal('');
  osAdminFormDept       = signal('');
  osAdminFormCat        = signal('Medications');
  osAdminFormSections   = signal<OsAdminSection[]>([]);
  osAdminFormErrorMsg   = signal('');
  osAdminNewOrderTexts  = signal<Record<string, string>>({});

  // Template methods
  tmplSelectedCatLabel(): string {
    if (this.tmplSelectedCat() === 'all') return 'All templates';
    return (Settings.TMPL_CATEGORIES as readonly {id:string; label:string}[])
      .find(c => c.id === this.tmplSelectedCat())?.label ?? '';
  }
  tmplTotalCount(): number {
    return this.ordersService.templates().length;
  }
  tmplCatTemplates(): OrderTemplate[] {
    const cat = this.tmplSelectedCat();
    const q = this.tmplSearch.toLowerCase();
    return this.ordersService.templates().filter(t => {
      const matchCat = cat === 'all' || t.categoryId === cat;
      const matchQ = !q || t.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }
  tmplCatOrderTypes(): string[] {
    return this.tmplCatConfig()[this.tmplSelectedCat()]?.orderTypes ?? [];
  }
  tmplCatOrderTypesForForm(): string[] {
    const cat = this.tmplSelectedCat();
    if (cat === 'all') return Settings.TMPL_ALL_ORDER_TYPES;
    return this.tmplCatConfig()[cat]?.orderTypes ?? [];
  }
  tmplAvailableOrderTypes(): string[] {
    const current = new Set(this.tmplCatOrderTypes());
    return Settings.TMPL_ALL_ORDER_TYPES.filter(ot => !current.has(ot));
  }
  tmplCatGraphs(): {enabled:boolean; archetypes:string[]; name:string}[] {
    return this.tmplCatConfig()[this.tmplSelectedCat()]?.graphs ?? [];
  }
  tmplRespOptions(): string[] {
    const k = this.tmplFormRespKind();
    if (k === 'Person') return this.tmplPersons;
    if (k === 'Role') return this.tmplRoles;
    return this.tmplUnits;
  }
  tmplFormError(): string { return this.tmplFormErrorMsg(); }
  tmplDeleteConfirmName(): string {
    const id = this.tmplDeleteConfirmId();
    if (!id) return '';
    return this.ordersService.templates().find(t => t.id === id)?.name ?? '';
  }

  tmplSelectCat(id: string): void {
    this.tmplSelectedCat.set(id);
    this.tmplView.set('config');
    this.tmplContextMenuCat.set(null);
    this.tmplDeleteConfirmId.set(null);
  }
  tmplToggleContextMenu(catId: string, e: Event): void {
    e.stopPropagation();
    this.tmplContextMenuCat.update(v => v === catId ? null : catId);
  }
  tmplCatAction(action: 'rename' | 'delete', catId: string): void {
    this.tmplContextMenuCat.set(null);
    this.toastSvc.show({
      text: (action === 'rename' ? 'Rename category' : 'Delete category') + ': This feature is out of scope for the current prototype.',
      type: 'info',
    });
  }
  tmplFilterClick(): void {
    this.toastSvc.show({ text: 'Filter panel is out of scope for this prototype.', type: 'info' });
  }
  tmplNewTemplate(): void {
    this.tmplEditingId.set(null);
    this.tmplFormName.set('');
    this.tmplFormOrderType.set('General');
    this.tmplFormDesc.set('');
    this.tmplFormSchedule.set('no-default');
    this.tmplFormTasks.set([]);
    this.tmplFormRespKind.set('Role');
    this.tmplFormRespValue.set('');
    this.tmplFormErrorMsg.set('');
    this.tmplNewTaskTextSig.set('');
    this.tmplView.set('form');
  }
  tmplEditTemplate(id: string): void {
    const tmpl = this.ordersService.templates().find(t => t.id === id);
    if (!tmpl) return;
    this.tmplEditingId.set(id);
    this.tmplFormName.set(tmpl.name);
    this.tmplFormOrderType.set(tmpl.orderType);
    this.tmplFormDesc.set(tmpl.description);
    this.tmplFormSchedule.set(tmpl.defaultSchedule);
    this.tmplFormTasks.set(tmpl.tasks.map((t, i) => ({
      id: `et-${i}`, name: t.name, assignee: t.assignee, freq: t.freq, expanded: false,
    })));
    this.tmplFormRespKind.set(tmpl.responsibleKind);
    this.tmplFormRespValue.set(tmpl.responsibleValue);
    this.tmplFormErrorMsg.set('');
    this.tmplNewTaskTextSig.set('');
    this.tmplView.set('form');
  }
  tmplCancelForm(): void {
    this.tmplView.set('config');
    this.tmplEditingId.set(null);
  }
  tmplResetForm(): void {
    const id = this.tmplEditingId();
    if (id) {
      this.tmplEditTemplate(id);
    } else {
      this.tmplNewTemplate();
    }
  }
  tmplRequestDeleteFromForm(): void {
    const id = this.tmplEditingId();
    if (!id) return;
    this.tmplView.set('config');
    this.tmplDeleteConfirmId.set(id);
  }
  tmplSaveTemplate(): void {
    const name = this.tmplFormName().trim();
    const orderType = this.tmplFormOrderType();
    if (!name || !orderType) {
      this.tmplFormErrorMsg.set('Template name and order type are required.');
      return;
    }
    const cat = this.tmplSelectedCat() === 'all' ? 'general' : this.tmplSelectedCat();
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const editId = this.tmplEditingId();
    const tmpl: OrderTemplate = {
      id: editId ?? `tmpl-${Date.now()}`,
      categoryId: cat,
      name,
      orderType,
      description: this.tmplFormDesc(),
      defaultSchedule: this.tmplFormSchedule(),
      tasks: this.tmplFormTasks().map(t => ({ name: t.name, assignee: t.assignee, freq: t.freq })),
      responsibleKind: this.tmplFormRespKind(),
      responsibleValue: this.tmplFormRespValue(),
      lastModified: now,
    };
    if (editId) {
      this.ordersService.updateTemplate(tmpl);
      this.toastSvc.show({ text: `"${name}" has been updated.`, type: 'success' });
    } else {
      this.ordersService.addTemplate(tmpl);
      this.toastSvc.show({ text: `"${name}" is now available in Create order.`, type: 'success' });
    }
    this.tmplView.set('config');
    this.tmplEditingId.set(null);
  }
  tmplConfirmDelete(id: string): void {
    this.tmplDeleteConfirmId.set(id);
  }
  tmplExecuteDelete(): void {
    const id = this.tmplDeleteConfirmId();
    if (!id) return;
    const name = this.ordersService.templates().find(t => t.id === id)?.name ?? '';
    this.ordersService.deleteTemplate(id);
    this.tmplDeleteConfirmId.set(null);
    this.toastSvc.show({ text: `"${name}" has been removed.`, type: 'error' });
  }
  tmplToggleAddOt(): void { this.tmplAddOtOpen.update(v => !v); }
  tmplAddOrderType(ot: string): void {
    this.tmplCatConfig.update(cfg => {
      const cat = this.tmplSelectedCat();
      const cur = cfg[cat] ?? { orderTypes: [], graphs: Settings.mkDefaultGraphs() };
      return { ...cfg, [cat]: { ...cur, orderTypes: [...cur.orderTypes, ot] } };
    });
    this.tmplAddOtOpen.set(false);
  }
  tmplRemoveOrderType(ot: string): void {
    this.tmplCatConfig.update(cfg => {
      const cat = this.tmplSelectedCat();
      const cur = cfg[cat];
      if (!cur) return cfg;
      return { ...cfg, [cat]: { ...cur, orderTypes: cur.orderTypes.filter(o => o !== ot) } };
    });
  }
  tmplToggleGraph(gi: number): void {
    this.tmplCatConfig.update(cfg => {
      const cat = this.tmplSelectedCat();
      const cur = { ...cfg[cat] };
      const graphs = cur.graphs.map((g, i) => i === gi ? { ...g, enabled: !g.enabled } : g);
      return { ...cfg, [cat]: { ...cur, graphs } };
    });
  }
  tmplSetGraphName(gi: number, name: string): void {
    this.tmplCatConfig.update(cfg => {
      const cat = this.tmplSelectedCat();
      const cur = { ...cfg[cat] };
      const graphs = cur.graphs.map((g, i) => i === gi ? { ...g, name } : g);
      return { ...cfg, [cat]: { ...cur, graphs } };
    });
  }
  tmplToggleAddArch(gi: number): void {
    this.tmplAddArchOpenIdx.update(v => v === gi ? null : gi);
  }
  tmplAddArchetype(gi: number, a: string): void {
    this.tmplCatConfig.update(cfg => {
      const cat = this.tmplSelectedCat();
      const cur = { ...cfg[cat] };
      const graphs = cur.graphs.map((g, i) => i === gi ? { ...g, archetypes: [...g.archetypes, a] } : g);
      return { ...cfg, [cat]: { ...cur, graphs } };
    });
    this.tmplAddArchOpenIdx.set(null);
  }
  tmplRemoveArchetype(gi: number, a: string): void {
    this.tmplCatConfig.update(cfg => {
      const cat = this.tmplSelectedCat();
      const cur = { ...cfg[cat] };
      const graphs = cur.graphs.map((g, i) => i === gi ? { ...g, archetypes: g.archetypes.filter(x => x !== a) } : g);
      return { ...cfg, [cat]: { ...cur, graphs } };
    });
  }
  tmplAvailableArchetypes(gi: number): string[] {
    const g = this.tmplCatGraphs()[gi];
    if (!g) return [];
    const used = new Set(g.archetypes);
    return Settings.TMPL_ARCHETYPES.filter(a => !used.has(a));
  }
  tmplToggleFormTask(id: string): void {
    this.tmplFormTasks.update(tasks => tasks.map(t => t.id === id ? { ...t, expanded: !t.expanded } : t));
  }
  tmplDeleteFormTask(idx: number, e: Event): void {
    e.stopPropagation();
    this.tmplFormTasks.update(tasks => tasks.filter((_, i) => i !== idx));
  }
  tmplAddFormTask(): void {
    const name = this.tmplNewTaskTextSig().trim();
    if (!name) return;
    this.tmplFormTasks.update(tasks => [
      ...tasks,
      { id: `ft-${++this.tmplTaskSeq}`, name, assignee: '', freq: '', expanded: false },
    ]);
    this.tmplNewTaskTextSig.set('');
  }
  tmplSetFormTaskAssignee(id: string, value: string): void {
    this.tmplFormTasks.update(tasks => tasks.map(t => t.id === id ? { ...t, assignee: value } : t));
  }
  tmplSetFormTaskFreq(id: string, f: string): void {
    this.tmplFormTasks.update(tasks => tasks.map(t => t.id === id ? { ...t, freq: f } : t));
  }

  // ── Default settings state ──────────────────────────────────
  // ASSUMPTION: All values mocked; no backend persistence.
  overdueEnabled   = signal(true);
  overdueAmount    = signal(48);
  overdueUnit      = signal<'hours' | 'days'>('hours');

  orderSetsEnabled = signal(true);

  doubleSignEnabled = signal(false);
  doubleSignScope   = signal<'all' | 'selected'>('all');

  inheritFromOrg = signal(true);

  // Order types — ASSUMPTION: list and enabled states are mocked in-memory.
  // ASSUMPTION: subtype counts are representative mocked values.
  orderTypes = signal([
    { id: 'lab',       label: 'Laboratory',          subtypes: 9,  enabled: true,  inherited: true  },
    { id: 'rad',       label: 'Radiology',            subtypes: 7,  enabled: true,  inherited: true  },
    { id: 'med',       label: 'Medication',           subtypes: 7,  enabled: true,  inherited: false },
    { id: 'proc',      label: 'Procedure',            subtypes: 5,  enabled: true,  inherited: false },
    { id: 'consult',   label: 'Consultation',         subtypes: 3,  enabled: true,  inherited: false },
    { id: 'nursing',   label: 'Nursing care',         subtypes: 3,  enabled: false, inherited: false },
    { id: 'diet',      label: 'Diet & nutrition',     subtypes: 4,  enabled: false, inherited: false },
    { id: 'physio',    label: 'Physiotherapy',        subtypes: 3,  enabled: false, inherited: false },
    { id: 'blood',     label: 'Blood products',       subtypes: 4,  enabled: false, inherited: true  },
    { id: 'microb',    label: 'Microbiology',         subtypes: 4,  enabled: true,  inherited: true  },
    { id: 'path',      label: 'Pathology',            subtypes: 3,  enabled: false, inherited: false },
    { id: 'social',    label: 'Social services',      subtypes: 3,  enabled: false, inherited: false },
  ]);

  orderTypeSearch = '';

  filteredOrderTypes = () => {
    const q = this.orderTypeSearch.toLowerCase();
    return q ? this.orderTypes().filter(t => t.label.toLowerCase().includes(q)) : this.orderTypes();
  };

  enabledOrderTypeCount = () => this.orderTypes().filter(t => t.enabled).length;

  toggleOrderType(ot: { id: string; label: string; enabled: boolean; inherited: boolean }) {
    this.orderTypes.update(list =>
      list.map(t => t.id === ot.id ? { ...t, enabled: !t.enabled } : t)
    );
  }

  selectAllOrderTypes() {
    this.orderTypes.update(list => list.map(t => ({ ...t, enabled: true })));
  }

  deselectAllOrderTypes() {
    this.orderTypes.update(list => list.map(t => ({ ...t, enabled: false })));
  }


  // ── Order mapping state ─────────────────────────────────────
  // ASSUMPTION: All order type and archetype data is mocked in-memory.
  // ASSUMPTION: Drag-and-drop reordering is visual only (not functional).
  // ASSUMPTION: "Add field" creates a blank field; no archetype browser is implemented.
  omSearch         = '';
  omRightSearch    = '';
  omSelected       = signal<string | null>('lab');
  omAttributeDetails = signal(false);
  omExpanded       = signal<Set<string>>(new Set<string>(['lab-blood']));
  omAdvancedOpen   = signal<Set<string>>(new Set<string>());
  omFieldExpanded  = signal<Set<string>>(new Set<string>(['lab-blood-f1']));
  omExecSectionExpanded = signal<Set<string>>(new Set<string>(['lab-blood-exec1']));
  omExecFieldExpanded   = signal<Set<string>>(new Set<string>());
  omMappedOpen     = true;
  omUnmappedOpen   = true;

  readonly omEnglishOptions = ['Laboratory', 'Blood Work', 'Clinical Lab', 'Lab Services'];

  readonly omFieldTypes = [
    { value: 'text',          label: 'Text input' },
    { value: 'textarea',      label: 'Text area' },
    { value: 'number',        label: 'Numeric input' },
    { value: 'dropdown',      label: 'Dropdown' },
    { value: 'radio',         label: 'Radio group' },
    { value: 'checkbox',      label: 'Checkbox' },
    { value: 'toggle',        label: 'Toggle' },
    { value: 'date',          label: 'Date picker' },
    { value: 'datetime',      label: 'Date & time' },
    { value: 'dosage',        label: 'Dosage' },
    { value: 'frequency',     label: 'Frequency' },
    { value: 'unit-selector', label: 'Unit selector' },
    { value: 'multiselect',   label: 'Multi-select' },
    { value: 'lookup',        label: 'Search lookup' },
  ];

  omMappingData = signal<any[]>([
    {
      id: 'lab', label: 'Laboratory', code: 'openEHR-EHR-OBSERVATION.laboratory_test_result.v1',
      translations: { en: 'Laboratory', fi: 'Laboratorio', sv: 'Laboratorium', no: 'Laboratorium' },
      entries: [
        {
          id: 'lab-blood', observationId: 'Blood test', enabled: true,
          internalId: 'blood_test',
          description: 'Standard blood panel including CBC, metabolic panel and coagulation studies.',
          archetypeName: 'openEHR-EHR-OBSERVATION.laboratory_test_result.v1',
          archetypeType: 'OBSERVATION',
          archetypeNodeId: 'data[at0001]/events[at0002]/data[at0003]',
          aqlPath: "SELECT o/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value FROM EHR e CONTAINS OBSERVATION o WHERE o/archetype_node_id='openEHR-EHR-OBSERVATION.laboratory_test_result.v1'",
          fieldMappings: [
            { id: 'lab-blood-f1', displayLabel: 'Analyte name', internalName: 'analyte_name',
              placeholder: 'e.g. Haemoglobin', helperText: 'Name of the measured analyte',
              fieldType: 'lookup',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value',
              archetypeNodeName: 'Test result name (DV_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'lab-blood-f2', displayLabel: 'Result value', internalName: 'result_value',
              placeholder: 'Enter result', helperText: 'Numerical test result',
              fieldType: 'number',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0079]/value',
              archetypeNodeName: 'Result (DV_QUANTITY)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'lab-blood-f3', displayLabel: 'Unit', internalName: 'result_unit',
              placeholder: 'mmol/L', helperText: 'Unit of measurement',
              fieldType: 'unit-selector',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0079]/value/units',
              archetypeNodeName: 'Unit (String)',
              defaultValueType: 'static', defaultValue: 'mmol/L' },
            { id: 'lab-blood-f4', displayLabel: 'Interpretation', internalName: 'interpretation',
              placeholder: 'Select', helperText: 'Clinical interpretation',
              fieldType: 'dropdown',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value/normal_status',
              archetypeNodeName: 'Normal status (DV_CODED_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'lab-blood-f5', displayLabel: 'Collection date/time', internalName: 'collection_datetime',
              placeholder: '', helperText: 'When the sample was collected',
              fieldType: 'datetime',
              archetypeAttribute: '/data[at0001]/origin/value',
              archetypeNodeName: 'Origin time (DV_DATE_TIME)',
              defaultValueType: 'inherited', defaultValue: '' },
          ],
          executionSections: [
            {
              id: 'lab-blood-exec1', name: 'Result recording',
              archetype: 'openEHR-EHR-OBSERVATION.laboratory_test_result.v1', archetypeType: 'OBSERVATION',
              fields: [
                { id: 'lab-blood-ef1', displayLabel: 'Result value', internalName: 'result_value',
                  archetypePath: '/data[at0001]/events[at0002]/data[at0003]/items[at0079]/value',
                  fieldType: 'number', required: true },
                { id: 'lab-blood-ef2', displayLabel: 'Unit', internalName: 'result_unit',
                  archetypePath: '/data[at0001]/events[at0002]/data[at0003]/items[at0079]/value/units',
                  fieldType: 'unit-selector', required: false },
                { id: 'lab-blood-ef3', displayLabel: 'Collection date/time', internalName: 'collection_datetime',
                  archetypePath: '/data[at0001]/origin/value',
                  fieldType: 'datetime', required: true },
                { id: 'lab-blood-ef4', displayLabel: 'Performing laboratory', internalName: 'performing_lab',
                  archetypePath: '/protocol[at0004]/items[at0017]/value',
                  fieldType: 'text', required: false },
              ]
            },
            {
              id: 'lab-blood-exec2', name: 'Specimen collection',
              archetype: 'openEHR-EHR-ACTION.specimen_collection.v1', archetypeType: 'ACTION',
              fields: [
                { id: 'lab-blood-ef5', displayLabel: 'Collection method', internalName: 'collection_method',
                  archetypePath: '/description[at0001]/items[at0007]/value',
                  fieldType: 'dropdown', required: false },
                { id: 'lab-blood-ef6', displayLabel: 'Collected by', internalName: 'collected_by',
                  archetypePath: '/protocol[at0004]/items[at0009]/value',
                  fieldType: 'lookup', required: false },
              ]
            },
          ]
        },
        {
          id: 'lab-urine', observationId: 'Urine test', enabled: true,
          internalId: 'urine_test',
          description: 'Urinalysis panel for physical, chemical and microscopic examination.',
          archetypeName: 'openEHR-EHR-OBSERVATION.laboratory_test_result.v1',
          archetypeType: 'OBSERVATION',
          archetypeNodeId: 'data[at0001]/events[at0002]/data[at0003]',
          aqlPath: "SELECT o/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value FROM EHR e CONTAINS OBSERVATION o WHERE o/archetype_node_id='openEHR-EHR-OBSERVATION.laboratory_test_result.v1'",
          fieldMappings: [
            { id: 'lab-urine-f1', displayLabel: 'Analyte name', internalName: 'analyte_name',
              placeholder: '', helperText: '',
              fieldType: 'lookup',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value',
              archetypeNodeName: 'Test result name (DV_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'lab-urine-f2', displayLabel: 'Result value', internalName: 'result_value',
              placeholder: '', helperText: '',
              fieldType: 'number',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0079]/value',
              archetypeNodeName: 'Result (DV_QUANTITY)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'lab-urine-f3', displayLabel: 'Unit', internalName: 'result_unit',
              placeholder: 'mg/L', helperText: '',
              fieldType: 'unit-selector',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0079]/value/units',
              archetypeNodeName: 'Unit (String)',
              defaultValueType: 'static', defaultValue: 'mg/L' },
          ]
        },
        {
          id: 'lab-culture', observationId: 'Culture & sensitivity', enabled: false,
          internalId: 'culture_sensitivity',
          description: 'Microbiology culture and antimicrobial sensitivity results.',
          archetypeName: 'openEHR-EHR-OBSERVATION.laboratory_test_result.v1',
          archetypeType: 'OBSERVATION',
          archetypeNodeId: 'data[at0001]/events[at0002]/data[at0003]',
          aqlPath: "SELECT o/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value FROM EHR e CONTAINS OBSERVATION o",
          fieldMappings: [
            { id: 'lab-culture-f1', displayLabel: 'Organism identified', internalName: 'organism',
              placeholder: 'e.g. E. coli', helperText: '',
              fieldType: 'lookup',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value',
              archetypeNodeName: 'Organism (DV_CODED_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'lab-culture-f2', displayLabel: 'Sensitivity result', internalName: 'sensitivity',
              placeholder: '', helperText: '',
              fieldType: 'dropdown',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0078]/value/defining_code',
              archetypeNodeName: 'Sensitivity (DV_CODED_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
          ]
        },
      ]
    },
    {
      id: 'rad', label: 'Radiology', code: 'openEHR-EHR-OBSERVATION.imaging_exam_result.v0',
      translations: { en: 'Radiology', fi: 'Radiologia', sv: 'Radiologi', no: 'Radiologi' },
      entries: [
        {
          id: 'rad-xray', observationId: 'X-ray', enabled: true,
          internalId: 'xray_request',
          description: 'Plain film radiograph request and result recording.',
          archetypeName: 'openEHR-EHR-OBSERVATION.imaging_exam_result.v0',
          archetypeType: 'OBSERVATION',
          archetypeNodeId: 'data[at0001]/events[at0002]/data[at0003]',
          aqlPath: "SELECT o/data[at0001]/events[at0002]/data[at0003]/items[at0004]/value FROM EHR e CONTAINS OBSERVATION o WHERE o/archetype_node_id='openEHR-EHR-OBSERVATION.imaging_exam_result.v0'",
          fieldMappings: [
            { id: 'rad-xray-f1', displayLabel: 'Examination type', internalName: 'exam_type',
              placeholder: '', helperText: '',
              fieldType: 'dropdown',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0021]/value',
              archetypeNodeName: 'Examination type (DV_CODED_TEXT)',
              defaultValueType: 'static', defaultValue: 'X-ray' },
            { id: 'rad-xray-f2', displayLabel: 'Body site', internalName: 'body_site',
              placeholder: 'e.g. Chest', helperText: 'Anatomical location',
              fieldType: 'lookup',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0004]/value',
              archetypeNodeName: 'Body site (DV_CODED_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'rad-xray-f3', displayLabel: 'Clinical indication', internalName: 'indication',
              placeholder: 'Reason for examination', helperText: '',
              fieldType: 'textarea',
              archetypeAttribute: '/data[at0001]/events[at0002]/data[at0003]/items[at0005]/value',
              archetypeNodeName: 'Clinical indication (DV_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
          ]
        },
        {
          id: 'rad-ct', observationId: 'CT scan', enabled: true,
          internalId: 'ct_scan',
          description: 'Computed tomography request and findings.',
          archetypeName: 'openEHR-EHR-OBSERVATION.imaging_exam_result.v0',
          archetypeType: 'OBSERVATION',
          archetypeNodeId: 'data[at0001]/events[at0002]/data[at0003]',
          aqlPath: "SELECT o/data[at0001]/events[at0002]/data[at0003]/items[at0004]/value FROM EHR e CONTAINS OBSERVATION o WHERE o/archetype_node_id='openEHR-EHR-OBSERVATION.imaging_exam_result.v0'",
          fieldMappings: []
        },
      ]
    },
    {
      id: 'med', label: 'Medication', code: 'openEHR-EHR-INSTRUCTION.medication_order.v3',
      translations: { en: 'Medication', fi: 'Lääkitys', sv: 'Läkemedel', no: 'Medisinering' },
      entries: [
        {
          id: 'med-oral', observationId: 'Oral medication', enabled: true,
          internalId: 'oral_medication',
          description: 'Prescription for oral drug administration.',
          archetypeName: 'openEHR-EHR-INSTRUCTION.medication_order.v3',
          archetypeType: 'INSTRUCTION',
          archetypeNodeId: 'activities[at0001]/description[at0002]',
          aqlPath: "SELECT i/activities[at0001]/description[at0002]/items[at0070]/value FROM EHR e CONTAINS INSTRUCTION i WHERE i/archetype_node_id='openEHR-EHR-INSTRUCTION.medication_order.v3'",
          fieldMappings: [
            { id: 'med-oral-f1', displayLabel: 'Medication name', internalName: 'medication_name',
              placeholder: 'Search medication…', helperText: 'Active ingredient or brand name',
              fieldType: 'lookup',
              archetypeAttribute: '/activities[at0001]/description[at0002]/items[at0070]/value',
              archetypeNodeName: 'Medication item (DV_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'med-oral-f2', displayLabel: 'Dose', internalName: 'dose_amount',
              placeholder: 'e.g. 500', helperText: '',
              fieldType: 'dosage',
              archetypeAttribute: '/activities[at0001]/description[at0002]/items[at0055]/value',
              archetypeNodeName: 'Dose amount (DV_QUANTITY)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'med-oral-f3', displayLabel: 'Dose unit', internalName: 'dose_unit',
              placeholder: 'mg', helperText: '',
              fieldType: 'unit-selector',
              archetypeAttribute: '/activities[at0001]/description[at0002]/items[at0055]/value/units',
              archetypeNodeName: 'Dose unit (String)',
              defaultValueType: 'static', defaultValue: 'mg' },
            { id: 'med-oral-f4', displayLabel: 'Route', internalName: 'route',
              placeholder: '', helperText: '',
              fieldType: 'dropdown',
              archetypeAttribute: '/activities[at0001]/description[at0002]/items[at0057]/value',
              archetypeNodeName: 'Route (DV_CODED_TEXT)',
              defaultValueType: 'static', defaultValue: 'Oral' },
            { id: 'med-oral-f5', displayLabel: 'Frequency', internalName: 'frequency',
              placeholder: '', helperText: 'How often to administer',
              fieldType: 'frequency',
              archetypeAttribute: '/activities[at0001]/description[at0002]/items[at0037]/value',
              archetypeNodeName: 'Administration timing (DV_PARSABLE)',
              defaultValueType: 'inherited', defaultValue: '' },
          ]
        },
        {
          id: 'med-iv', observationId: 'IV medication', enabled: true,
          internalId: 'iv_medication',
          description: 'Intravenous medication prescription and administration record.',
          archetypeName: 'openEHR-EHR-INSTRUCTION.medication_order.v3',
          archetypeType: 'INSTRUCTION',
          archetypeNodeId: 'activities[at0001]/description[at0002]',
          aqlPath: "SELECT i/activities[at0001]/description[at0002]/items[at0070]/value FROM EHR e CONTAINS INSTRUCTION i WHERE i/archetype_node_id='openEHR-EHR-INSTRUCTION.medication_order.v3'",
          fieldMappings: []
        },
      ]
    },
    {
      id: 'proc', label: 'Procedure', code: 'openEHR-EHR-ACTION.procedure.v1',
      translations: { en: 'Procedure', fi: 'Toimenpide', sv: 'Procedur', no: 'Prosedyre' },
      entries: [
        {
          id: 'proc-minor', observationId: 'Minor procedure', enabled: true,
          internalId: 'minor_procedure',
          description: 'Minor surgical or clinical procedure performed at the bedside or in clinic.',
          archetypeName: 'openEHR-EHR-ACTION.procedure.v1',
          archetypeType: 'ACTION',
          archetypeNodeId: 'description[at0001]',
          aqlPath: "SELECT a/description[at0001]/items[at0002]/value FROM EHR e CONTAINS ACTION a WHERE a/archetype_node_id='openEHR-EHR-ACTION.procedure.v1'",
          fieldMappings: [
            { id: 'proc-minor-f1', displayLabel: 'Procedure name', internalName: 'procedure_name',
              placeholder: 'Search procedure…', helperText: '',
              fieldType: 'lookup',
              archetypeAttribute: '/description[at0001]/items[at0002]/value',
              archetypeNodeName: 'Procedure name (DV_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'proc-minor-f2', displayLabel: 'Priority', internalName: 'priority',
              placeholder: '', helperText: 'Urgency of the procedure',
              fieldType: 'dropdown',
              archetypeAttribute: '/description[at0001]/items[at0146]/value',
              archetypeNodeName: 'Priority (DV_CODED_TEXT)',
              defaultValueType: 'org', defaultValue: 'Routine' },
          ]
        },
      ]
    },
    {
      id: 'consult', label: 'Consultation', code: 'openEHR-EHR-COMPOSITION.encounter.v1',
      translations: { en: 'Consultation', fi: 'Konsultaatio', sv: 'Konsultation', no: 'Konsultasjon' },
      entries: [
        {
          id: 'cons-std', observationId: 'Standard consult', enabled: true,
          internalId: 'standard_consult',
          description: 'General outpatient or inpatient consultation request.',
          archetypeName: 'openEHR-EHR-COMPOSITION.encounter.v1',
          archetypeType: 'COMPOSITION',
          archetypeNodeId: 'content',
          aqlPath: "SELECT c/content FROM EHR e CONTAINS COMPOSITION c WHERE c/archetype_node_id='openEHR-EHR-COMPOSITION.encounter.v1'",
          fieldMappings: [
            { id: 'cons-std-f1', displayLabel: 'Reason for referral', internalName: 'referral_reason',
              placeholder: 'Enter reason…', helperText: '',
              fieldType: 'textarea',
              archetypeAttribute: '/content/items[at0001]/value',
              archetypeNodeName: 'Reason (DV_TEXT)',
              defaultValueType: 'static', defaultValue: '' },
            { id: 'cons-std-f2', displayLabel: 'Urgency', internalName: 'urgency',
              placeholder: '', helperText: '',
              fieldType: 'dropdown',
              archetypeAttribute: '/content/items[at0002]/value',
              archetypeNodeName: 'Urgency (DV_CODED_TEXT)',
              defaultValueType: 'org', defaultValue: 'Routine' },
          ]
        },
      ]
    },
  ]);

  omUnmappedData: { id: string; label: string; code: string }[] = [
    { id: 'nursing', label: 'Nursing care',    code: '' },
    { id: 'diet',    label: 'Diet & nutrition', code: '' },
    { id: 'physio',  label: 'Physiotherapy',   code: '' },
    { id: 'blood',   label: 'Blood products',  code: '' },
  ];

  filteredMappedTypes = () => {
    const q = this.omSearch.toLowerCase();
    const data = this.omMappingData();
    return q ? data.filter((t: any) => t.label.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
             : data;
  };

  filteredUnmappedTypes = () => {
    const q = this.omSearch.toLowerCase();
    return q ? this.omUnmappedData.filter(t => t.label.toLowerCase().includes(q))
             : this.omUnmappedData;
  };

  omSelectedItem = () => this.omMappingData().find((d: any) => d.id === this.omSelected()) ?? null;

  toggleOmExpand(id: string) {
    this.omExpanded.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  toggleOmAdvanced(id: string) {
    this.omAdvancedOpen.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  toggleOmFieldExpanded(id: string) {
    this.omFieldExpanded.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  omFieldTypeLabel(value: string): string {
    return this.omFieldTypes.find(t => t.value === value)?.label ?? value;
  }

  addFieldMapping(entryId: string, event: Event) {
    event.stopPropagation();
    const newId = entryId + '-f' + Date.now();
    this.omMappingData.update(groups => groups.map((group: any) => ({
      ...group,
      entries: group.entries.map((entry: any) =>
        entry.id !== entryId ? entry : {
          ...entry,
          fieldMappings: [...(entry.fieldMappings ?? []), {
            id: newId, displayLabel: 'New field', internalName: 'new_field',
            placeholder: '', helperText: '',
            fieldType: 'text',
            archetypeAttribute: '', archetypeNodeName: '',
            defaultValueType: 'static', defaultValue: ''
          }]
        }
      )
    })));
    this.omFieldExpanded.update(set => { const next = new Set(set); next.add(newId); return next; });
  }

  toggleOmExecSection(id: string) {
    this.omExecSectionExpanded.update(set => { const next = new Set(set); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
  toggleOmExecField(id: string) {
    this.omExecFieldExpanded.update(set => { const next = new Set(set); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
  addExecSection(entryId: string) {
    const newId = entryId + '-exec-' + Date.now();
    this.omMappingData.update(groups => groups.map((group: any) => ({
      ...group,
      entries: group.entries.map((entry: any) =>
        entry.id !== entryId ? entry : {
          ...entry,
          executionSections: [...(entry.executionSections ?? []), {
            id: newId, name: 'New section',
            archetype: entry.archetypeName ?? '', archetypeType: 'OBSERVATION',
            fields: []
          }]
        }
      )
    })));
    this.omExecSectionExpanded.update(set => { const next = new Set(set); next.add(newId); return next; });
  }
  removeExecSection(entryId: string, sectionId: string, event: Event) {
    event.stopPropagation();
    this.omMappingData.update(groups => groups.map((group: any) => ({
      ...group,
      entries: group.entries.map((entry: any) =>
        entry.id !== entryId ? entry : {
          ...entry,
          executionSections: (entry.executionSections ?? []).filter((s: any) => s.id !== sectionId)
        }
      )
    })));
  }
  addExecField(entryId: string, sectionId: string, event: Event) {
    event.stopPropagation();
    const newId = sectionId + '-ef-' + Date.now();
    this.omMappingData.update(groups => groups.map((group: any) => ({
      ...group,
      entries: group.entries.map((entry: any) =>
        entry.id !== entryId ? entry : {
          ...entry,
          executionSections: (entry.executionSections ?? []).map((sec: any) =>
            sec.id !== sectionId ? sec : {
              ...sec,
              fields: [...(sec.fields ?? []), {
                id: newId, displayLabel: 'New field', internalName: 'new_field',
                archetypePath: '', fieldType: 'text', required: false
              }]
            }
          )
        }
      )
    })));
    this.omExecFieldExpanded.update(set => { const next = new Set(set); next.add(newId); return next; });
  }
  removeExecField(entryId: string, sectionId: string, fieldId: string, event: Event) {
    event.stopPropagation();
    this.omMappingData.update(groups => groups.map((group: any) => ({
      ...group,
      entries: group.entries.map((entry: any) =>
        entry.id !== entryId ? entry : {
          ...entry,
          executionSections: (entry.executionSections ?? []).map((sec: any) =>
            sec.id !== sectionId ? sec : {
              ...sec,
              fields: (sec.fields ?? []).filter((f: any) => f.id !== fieldId)
            }
          )
        }
      )
    })));
  }

  addOrderType() {
    const newId = 'order-new-' + Date.now();
    this.omUnmappedData.push({ id: newId, label: 'New order type', code: '' });
    this.omUnmappedOpen = true;
  }

  addSubtype() {
    const groupId = this.omSelected();
    if (!groupId) return;
    const newId = groupId + '-new-' + Date.now();
    this.omMappingData.update(groups => groups.map((group: any) =>
      group.id !== groupId ? group : {
        ...group,
        entries: [...group.entries, {
          id: newId, observationId: 'New subtype', enabled: true,
          internalId: 'new_subtype', description: '',
          archetypeName: group.entries[0]?.archetypeName ?? '',
          archetypeType: group.entries[0]?.archetypeType ?? 'OBSERVATION',
          archetypeNodeId: '',
          aqlPath: '',
          fieldMappings: []
        }]
      }
    ));
    this.omExpanded.update(set => { const next = new Set(set); next.add(newId); return next; });
  }

  // ── Billing codes state ─────────────────────────────────────
  // ASSUMPTION: Billing codes and rows are mocked in-memory; no backend persistence.
  bcSearch = '';
  bcSystemAustria = 'leistungskatalog';
  readonly bcCodes = ['3101Y', '3102Y', '3103Y', 'AA1BA', 'AA1BB', 'CA1AA', 'EA1AB'];
  bcRows: { id: string; task: string; billingCode: string; estTime: string; timeUnit: string }[] = [
    { id: 'bc1', task: 'Text', billingCode: '3101Y', estTime: 'Text', timeUnit: 'min' },
    { id: 'bc2', task: 'Text', billingCode: '3101Y', estTime: 'Text', timeUnit: 'min' },
    { id: 'bc3', task: 'Text', billingCode: '3101Y', estTime: 'Text', timeUnit: 'min' },
  ];

  filteredBcRows = () => {
    const q = this.bcSearch.toLowerCase();
    return q ? this.bcRows.filter(r => r.task.toLowerCase().includes(q) || r.billingCode.toLowerCase().includes(q)) : this.bcRows;
  };

  addBcRow() {
    this.bcRows.push({ id: 'bc-' + Date.now(), task: '', billingCode: '3101Y', estTime: '', timeUnit: 'min' });
  }

  removeBcRow(id: string) {
    this.bcRows = this.bcRows.filter(r => r.id !== id);
  }

  clearBcTask(id: string) {
    const row = this.bcRows.find(r => r.id === id);
    if (row) row.task = '';
  }

  saveSettings() {
    alert('Settings saved (prototype).');
  }
  cancelSettings() {
    // prototype: revert is not implemented
  }

  // ── Order Sets admin methods ────────────────────────────────────────────────
  osaFilteredSets(): OsAdminSet[] {
    const q = this.osAdminSearch.trim().toLowerCase();
    if (!q) return this.osAdminSets();
    return this.osAdminSets().filter(s =>
      s.name.toLowerCase().includes(q) || s.department.toLowerCase().includes(q)
    );
  }
  osaSelectedSet(): OsAdminSet | null {
    const id = this.osAdminSelectedId();
    return id ? (this.osAdminSets().find(s => s.id === id) ?? null) : null;
  }
  osaDeleteConfirmName(): string {
    const id = this.osAdminDeleteConfirmId();
    return id ? (this.osAdminSets().find(s => s.id === id)?.name ?? '') : '';
  }
  osaSelectSet(id: string): void {
    this.osAdminSelectedId.set(id);
    this.osAdminView.set('config');
  }
  osaNewSet(): void {
    this.osAdminEditingId.set(null);
    this.osAdminSelectedId.set(null);
    this.osAdminFormName.set('');
    this.osAdminFormDept.set('');
    this.osAdminFormCat.set('Medications');
    this.osAdminFormSections.set([]);
    this.osAdminFormErrorMsg.set('');
    this.osAdminNewOrderTexts.set({});
    this.osAdminView.set('form');
  }
  osaEditSelected(): void {
    const s = this.osaSelectedSet();
    if (!s) return;
    this.osaLoadIntoForm(s);
  }
  osaEditById(id: string): void {
    this.osAdminSelectedId.set(id);
    const s = this.osAdminSets().find(x => x.id === id);
    if (!s) return;
    this.osaLoadIntoForm(s);
  }
  private osaLoadIntoForm(s: OsAdminSet): void {
    this.osAdminEditingId.set(s.id);
    this.osAdminFormName.set(s.name);
    this.osAdminFormDept.set(s.department);
    this.osAdminFormCat.set(s.category);
    this.osAdminFormSections.set(s.sections.map(sec => ({
      ...sec, orders: sec.orders.map(o => ({ ...o }))
    })));
    this.osAdminFormErrorMsg.set('');
    this.osAdminNewOrderTexts.set({});
    this.osAdminView.set('form');
  }
  osaCancelForm(): void {
    this.osAdminView.set('config');
    this.osAdminEditingId.set(null);
  }
  osaResetForm(): void {
    if (this.osAdminEditingId()) { this.osaEditById(this.osAdminEditingId()!); } else { this.osaNewSet(); }
  }
  osaSaveSet(): void {
    const name = this.osAdminFormName().trim();
    if (!name) { this.osAdminFormErrorMsg.set('Name is required.'); return; }
    const id = this.osAdminEditingId();
    const now = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    if (id) {
      this.osAdminSets.update(sets => sets.map(s => s.id === id ? {
        ...s, name, department: this.osAdminFormDept(), category: this.osAdminFormCat(),
        sections: this.osAdminFormSections(), lastUpdated: now,
      } : s));
    } else {
      const newId = 'osa-' + Date.now();
      this.osAdminSets.update(sets => [...sets, {
        id: newId, name, department: this.osAdminFormDept(), category: this.osAdminFormCat(),
        sections: this.osAdminFormSections(), lastUpdated: now,
      }]);
      this.osAdminSelectedId.set(newId);
    }
    this.osAdminFormErrorMsg.set('');
    this.osAdminEditingId.set(null);
    this.osAdminView.set('config');
    this.toastSvc.show({ text: 'Order set saved', type: 'success' });
  }
  osaExecuteDelete(): void {
    const id = this.osAdminDeleteConfirmId();
    if (!id) return;
    this.osAdminSets.update(sets => sets.filter(s => s.id !== id));
    this.osAdminDeleteConfirmId.set(null);
    this.osAdminSelectedId.set(null);
    this.osAdminView.set('config');
    this.toastSvc.show({ text: 'Order set deleted', type: 'success' });
  }
  osaAddSection(): void {
    const newSec: OsAdminSection = { id: 'sec-' + Date.now(), name: '', orders: [] };
    this.osAdminFormSections.update(secs => [...secs, newSec]);
  }
  osaRemoveSection(si: number): void {
    this.osAdminFormSections.update(secs => secs.filter((_, i) => i !== si));
  }
  osaUpdateSectionName(si: number, name: string): void {
    this.osAdminFormSections.update(secs => secs.map((s, i) => i === si ? { ...s, name } : s));
  }
  osaNewOrderText(si: number): string {
    return this.osAdminNewOrderTexts()[si] ?? '';
  }
  osaSetNewOrderText(si: number, v: string): void {
    this.osAdminNewOrderTexts.update(m => ({ ...m, [si]: v }));
  }
  osaAddOrder(si: number): void {
    const text = (this.osAdminNewOrderTexts()[si] ?? '').trim();
    if (!text) return;
    const newOrder: OsAdminOrder = {
      id: 'o-' + Date.now(), name: text, recommended: true,
      schedule: 'Daily', warning: '', billingCode: '',
    };
    this.osAdminFormSections.update(secs => secs.map((s, i) =>
      i === si ? { ...s, orders: [...s.orders, newOrder] } : s
    ));
    this.osAdminNewOrderTexts.update(m => ({ ...m, [si]: '' }));
  }
  osaRemoveOrder(si: number, oi: number): void {
    this.osAdminFormSections.update(secs => secs.map((s, i) =>
      i === si ? { ...s, orders: s.orders.filter((_, j) => j !== oi) } : s
    ));
  }
  osaUpdateOrder(si: number, oi: number, field: keyof OsAdminOrder, value: string | boolean): void {
    this.osAdminFormSections.update(secs => secs.map((s, i) =>
      i === si ? { ...s, orders: s.orders.map((o, j) => j === oi ? { ...o, [field]: value } : o) } : s
    ));
  }
}
