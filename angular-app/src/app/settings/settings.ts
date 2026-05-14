// Settings — Figma node 225:303252 (LOP – Order – Task Management)
// ASSUMPTION: "Menu" button (hamburger) navigates back to the previous view (per PO request).
// ASSUMPTION: Configuration list (Unit1–Unit8, Diabetes) and order chips are mocked in-memory.
// ASSUMPTION: Toggle/numeric states are in-memory only; no persistence.
// ASSUMPTION: "Modules > Orders" breadcrumb is the active module; only Default settings tab has content.
import { Component, Output, EventEmitter, signal } from '@angular/core';
import { NgFor, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { SpineDecorativeBadge, SpineDecorativeChip } from '@spine/web-theme';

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


@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [NgFor, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault, FormsModule, NgbAccordionModule, SpineDecorativeBadge, SpineDecorativeChip],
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

              <!-- Templates: placeholder -->
              <div *ngIf="activeTabId === 'Templates'" class="adm-tab-pane">
                <div class="adm-replace-me">
                  <span class="adm-replace-text">Replace me</span>
                </div>
              </div>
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
  `
})
export class Settings {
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

  // State
  activeTabId  = 'Default settings';
  selectedConfig = signal<string>('Unit1');
  searchQuery = '';

  readonly otherTabs = ['Order mapping', 'Billing codes', 'Templates'];
  readonly units = ['Unit1', 'Unit2', 'Unit3', 'Unit4', 'Unit5', 'Diabetes', 'Unit7', 'Unit8'];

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
}
