/*
  ASSUMPTIONS AND DEFERRALS
  - Patient banner details (address, phone, DOB, sex, badges) are mocked per
    patient index. A real implementation would fetch from a patient API.
  - Left nav is static; clicking module items does not route to real content.
  - Main content shows DS_Replace Me placeholder (violet dashed, "Replace me").
  - Care Actions replaces the unnamed "Item 3" placeholder in the Figma nav.
  - Patient modules labels: Patient info / Medication / Signatures / Images
    (Figma shows unnamed Items 4-7 as placeholders).
*/
import { Component, Input, Output, EventEmitter, inject, signal } from '@angular/core';
import { NgIf, NgFor, NgClass } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import type { Patient } from '../recent-patients/recent-patients';
import { CareActions } from '../care-actions/care-actions';
import { CreateOrderModal } from '../create-order-modal/create-order-modal';
import type { CreatedOrder } from '../create-order-modal/create-order-modal';
import { OrdersService } from '../orders.service';

// ── Figma asset URLs — refreshed 12 May 2026 (expire ~19 May 2026) ──────────────
// Banner
const IMG_PATIENT_ICON     = 'https://www.figma.com/api/mcp/asset/0b7f86f3-236d-48c6-acda-bb86e4b9e365'; // DS-patient-icon 32×32
const IMG_WARNING_DIAMOND  = 'https://www.figma.com/api/mcp/asset/3ef55837-f188-42e0-9254-e469cadf0278'; // DS_Status-Badge diamond shape
const IMG_WARNING_EXCLAIM  = 'https://www.figma.com/api/mcp/asset/e197d270-383b-4be7-9c85-7c56322e6e95'; // DS_Status-Badge exclamation
const IMG_OVERFLOW         = 'https://www.figma.com/api/mcp/asset/842ab825-79b4-4be3-8c2e-f4e454c9ed31'; // Overflow ⋮ 3-dots
// Left nav
const IMG_HOME             = 'https://www.figma.com/api/mcp/asset/54618264-577c-44da-bbea-82bff47b7354'; // Home icon
const IMG_JOURNAL          = 'https://www.figma.com/api/mcp/asset/8ae994dc-9cf6-45d6-9444-7d61f53788aa'; // Book 2 / Journal view
const IMG_OBSERVATIONS     = 'https://www.figma.com/api/mcp/asset/9036cd1d-da8f-4d46-b318-8ec4c0c9ab2e'; // Graph 2 / Observations
const IMG_CARE_ACTIONS     = 'https://www.figma.com/api/mcp/asset/1b5a728d-de1f-460f-abbb-8d4d49f53f8c'; // Folder / Task Management
const IMG_ITEM4            = 'https://www.figma.com/api/mcp/asset/4b0436d6-3537-4b77-a608-e17915b5f2a2'; // Orders (Better)
const IMG_ITEM5            = 'https://www.figma.com/api/mcp/asset/b111e2f2-71c4-4ba1-b2f8-a461556d24c3'; // Medication (Better)
const IMG_ITEM6            = 'https://www.figma.com/api/mcp/asset/68886a6c-51ee-41f4-af57-40d700ca3de3'; // MedStandards
const IMG_ITEM7            = 'https://www.figma.com/api/mcp/asset/9e977326-2ab1-4120-b775-d222e66b1938'; // Statistics
// Module container header
const IMG_POPOUT           = 'https://www.figma.com/api/mcp/asset/496dd3d9-a17d-46ba-af79-175e6a1d550d'; // Settings gear (pop-out placeholder)
const IMG_CLOSE            = 'https://www.figma.com/api/mcp/asset/d32f72e1-2d4c-4a3f-9c8a-f82e35557d80'; // close X
// Side-panel
const IMG_ADDINFO          = 'https://www.figma.com/api/mcp/asset/f4d4d0d0-2008-4144-b6fd-b3bdc0b56f9e'; // Eq / Settings as Add info placeholder

interface PatientDetail {
  age: number;
  sex: string;
  unit: string;
  chips: { label: string; kind: 'red' | 'orange' | 'green' }[];
  address?: string;
  city?: string;
  phone?: string;
}

const MOCKED_DETAILS: PatientDetail[] = [
  { age: 79, sex: 'Mann',   unit: 'KAD-avdeling institusjon, Raum 234, TD Laura 88643, SD Corinne 88630', address: 'Dornacherstrasse 192', city: '4053 Basel', phone: '+41 61 281 23 45', chips: [{ label: 'Reanimation: Nein', kind: 'red' }, { label: 'IPS: Nein', kind: 'red' }, { label: 'Allergi: Penicillin', kind: 'red' }, { label: 'Mangelernährung', kind: 'orange' }, { label: 'Sturzrisiko', kind: 'orange' }, { label: 'Patientenverfügung', kind: 'green' }] },
  { age: 63, sex: 'Kvinne', unit: 'Sengepost, Raum 112',                                                 chips: [] },
  { age: 55, sex: 'Mann',   unit: 'Kirurg, Raum 307, TD Lars 88643',                                    chips: [{ label: 'Allergi: Penicillin', kind: 'red' }, { label: 'Sturzrisiko', kind: 'orange' }] },
  { age: 81, sex: 'Kvinne', unit: 'Geriatri, Raum 215',                                                  chips: [{ label: 'HLR-', kind: 'red' }, { label: 'Dekubitusrisiko', kind: 'orange' }, { label: 'Patientenverfügung', kind: 'green' }] },
  { age: 37, sex: 'Kvinne', unit: 'Poliklinikk, Raum 102',                                               chips: [] },
  { age: 42, sex: 'Mann',   unit: 'Kardiologi, Raum 420',                                               chips: [{ label: 'Allergi: Aspirin', kind: 'red' }] },
  { age: 29, sex: 'Mann',   unit: 'Ortopedi, Raum 311',                                                  chips: [] },
  { age: 52, sex: 'Kvinne', unit: 'Nevrologi, Raum 208',                                                 chips: [{ label: 'Mangelernährung', kind: 'orange' }] },
  { age: 70, sex: 'Kvinne', unit: 'Medisin, Raum 119',                                                   chips: [{ label: 'HLR-', kind: 'red' }, { label: 'Sturzrisiko', kind: 'orange' }] },
  { age: 66, sex: 'Mann',   unit: 'Medisin, Raum 203',                                                   chips: [] },
];

/* ── Patient modules section (Items 4-7 from Figma) ─────────────────────────── */
const PATIENT_MODULES = [
  { icon: IMG_ITEM4, label: 'Patient info' },
  { icon: IMG_ITEM5, label: 'Medication' },
  { icon: IMG_ITEM6, label: 'Signatures' },
  { icon: IMG_ITEM7, label: 'Images' },
];

@Component({
  selector: 'app-patient-context',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, CareActions],
  template: `
    <div class="pc-shell">

      <!-- ── DS_Main-menu: spans full height on the left ───────────────────── -->
      <nav class="pc-main-menu" aria-label="Patient modules">

        <!-- Group 1: Home (navigates back to dashboard) -->
        <div class="pc-menu-group">
          <button class="pc-menu-btn pc-menu-btn-home" (click)="back.emit()" aria-label="Home">
            <img [src]="homeImg" alt="" class="pc-menu-icon" />
            <span class="pc-menu-label">Home</span>
          </button>
        </div>

        <!-- Group 2: Modules -->
        <div class="pc-menu-group">
          <div class="pc-section-lbl">Modules</div>
          <button class="pc-menu-btn" [class.pc-menu-btn-active]="activeModule() === 'Journal view'"
                  (click)="activeModule.set('Journal view')" aria-label="Journal view">
            <img [src]="journalImg" alt="" class="pc-menu-icon" />
            <span class="pc-menu-label">Journal view</span>
          </button>
          <button class="pc-menu-btn" [class.pc-menu-btn-active]="activeModule() === 'Observations'"
                  (click)="activeModule.set('Observations')" aria-label="Observations">
            <img [src]="observImg" alt="" class="pc-menu-icon" />
            <span class="pc-menu-label">Observations</span>
          </button>
          <button class="pc-menu-btn" [class.pc-menu-btn-active]="activeModule() === 'Care Actions'"
                  (click)="activeModule.set('Care Actions')" aria-label="Care Actions">
            <img [src]="careActImg" alt="" class="pc-menu-icon" />
            <span class="pc-menu-label">Care Act...</span>
          </button>
        </div>

        <!-- Group 3: Patient modules (Items 4-7) -->
        <div class="pc-menu-group">
          <div class="pc-section-lbl">Patient modules</div>
          <button *ngFor="let m of patientModules"
                  class="pc-menu-btn"
                  [class.pc-menu-btn-active]="activeModule() === m.label"
                  (click)="activeModule.set(m.label)"
                  [attr.aria-label]="m.label">
            <img [src]="m.icon" alt="" class="pc-menu-icon" />
            <span class="pc-menu-label">{{ m.label }}</span>
          </button>
        </div>
      </nav>

      <!-- ── Right column: banner + content ───────────────────────────────── -->
      <div class="pc-right">

        <!-- DS_context-banner ──────────────────────────────────────────────── -->
        <div class="pc-banner">

          <!-- LEFT SIDE -->
          <div class="pc-banner-left">

            <!-- Patient avatar icon (Figma: DS-patient-icon 32×32) -->
            <div class="pc-basic-info">
              <div class="pc-basic-info-inner">
                <img [src]="patientIconImg" alt="" class="pc-patient-icon" />
              </div>
              <div class="pc-patient-col">
                <p class="pc-patient-name">
                  {{ patient.firstName }} {{ patient.lastName }} {{ patient.personalNumber }} ({{ detail.age }}år – {{ detail.sex }})
                </p>
                <p class="pc-patient-sub">{{ detail.unit }}</p>
              </div>
            </div><!-- /Basic info -->

            <!-- Chips: Red = critical (with DS_Status-Badge icon), Orange = warning, Green = info -->
            <div class="pc-chips" *ngIf="detail.chips.length > 0">
              <div *ngFor="let c of detail.chips" [ngClass]="'pc-chip pc-chip-' + c.kind">
                <!-- DS_Status-Badge icons — shown for red alert chips only -->
                <span *ngIf="c.kind === 'red'" class="pc-badge-icon">
                  <img [src]="warnDiamondImg" alt="" class="pc-badge-diamond" />
                  <img [src]="warnExclaimImg" alt="" class="pc-badge-exclaim" />
                </span>
                {{ c.label }}
              </div>
            </div>

            <!-- Address/Zip/Phone section — Figma banner shows these after chips -->
            <div class="pc-banner-addr" *ngIf="detail.address">
              <div class="pc-addr-col">
                <p class="pc-addr-label">Address</p>
                <p class="pc-addr-value">{{ detail.address }}</p>
              </div>
              <div class="pc-addr-divider"></div>
              <div class="pc-addr-col">
                <p class="pc-addr-label">Zip, City</p>
                <p class="pc-addr-value">{{ detail.city }}</p>
              </div>
              <div class="pc-addr-divider"></div>
              <div class="pc-addr-col">
                <p class="pc-addr-label">Phone</p>
                <p class="pc-addr-value">{{ detail.phone }}</p>
              </div>
            </div>

          </div><!-- /Banner left -->

          <!-- RIGHT: overflow ⋮ icon button — Figma shows only this, no "+ New order" text button -->
          <!-- ASSUMPTION: "+ New order" replaced with overflow ⋮ icon per Figma 193-37547 -->
          <div class="pc-banner-right">
            <button type="button" class="pc-icon-btn-32" aria-label="More options">
              <img [src]="overflowImg" alt="" class="pc-icon-24" />
            </button>
          </div>

        </div><!-- /DS_context-banner -->

        <!-- Content area: DS_Module container + DS_Side-panel ──────────── -->
        <div class="pc-content-area">

          <!-- DS_Module container: bg white, border 8px white, drop-shadow, rounded-8 -->
          <div class="pc-module-card" [class.pc-module-card-flush]="activeModule() === 'Care Actions'">

            <!-- title and icons row (h-32): hidden when Care Actions is active — it renders its own title -->
            <div class="pc-mod-header" *ngIf="activeModule() !== 'Care Actions'">
              <p class="pc-mod-title">{{ activeModule() || 'Module title' }}</p>
              <div class="pc-mod-actions">
                <button class="pc-icon-btn-32" aria-label="Pop out">
                  <img [src]="popoutImg" alt="" class="pc-icon-24" />
                </button>
                <button class="pc-icon-btn-32" aria-label="More">
                  <img [src]="overflowImg" alt="" class="pc-icon-24" />
                </button>
                <button class="pc-icon-btn-32" aria-label="Close" (click)="activeModule.set('')">
                  <img [src]="closeImg" alt="" class="pc-icon-24" />
                </button>
              </div>
            </div>

            <!-- Care Actions module: same UI as global menu but scoped to this patient -->
            <app-care-actions
              *ngIf="activeModule() === 'Care Actions'"
              [embedded]="true"
              [patientFilter]="currentPatientProfile">
            </app-care-actions>

            <!-- DS_Replace Me placeholder for all other modules -->
            <div class="pc-replace-me" *ngIf="activeModule() !== 'Care Actions'">
              <!-- ASSUMPTION: Figma DS_Replace Me node shows violet dashed border with centered violet text -->
              <span class="pc-replace-text">Replace me</span>
            </div>
          </div>

          <!-- DS_Side-panel: bg white, drop-shadow, shrink-0, px-6, py-16, rounded-8
               Width auto (= 32px icon + 12px h-padding = ~44px).
               "Add info" text wraps naturally at min-content width in this narrow panel. -->
          <div class="pc-side-panel">
            <button class="pc-icon-btn-32" aria-label="Add info">
              <img [src]="addInfoImg" alt="" class="pc-icon-24" />
            </button>
            <!-- Inter Regular 14px #64676a, text-center, min-w-full, w-min-content -->
            <p class="pc-side-lbl">Add info</p>
          </div>

        </div>
      </div><!-- /pc-right -->
    </div>

    <!-- Create Order modal is opened via NgbModal in openCreateOrder() -->
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; overflow: hidden; }

    /* ── Shell: flex-row, nav on left spans full height ───────────────────── */
    .pc-shell {
      display: flex; flex-direction: row; flex: 1; overflow: hidden;
      background: #f0f0f0; padding: 8px; gap: 0;
    }

    /* ── Right column: banner + content area ─────────────────────────── */
    .pc-right {
      display: flex; flex-direction: column; flex: 1; min-width: 0;
      gap: 8px; overflow: hidden; padding-left: 8px;
    }

    /* ── DS_context-banner ───────────────────────────────────────────────────── */
    /* Figma: bg white, px-16, h auto (left side h-64), drop-shadow */
    .pc-banner {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 16px; flex-shrink: 0;
      background: #fff; border-radius: 8px;
      box-shadow: 0 3px 3px rgba(48,52,55,.05);
    }

    /* Left side: flex-1, gap-16, h-64, items-center */
    .pc-banner-left {
      display: flex; align-items: center; gap: 16px;
      height: 64px; flex: 1; min-width: 0; overflow: hidden;
    }

    /* Right side: shrink-0, flex, items-center */
    .pc-banner-right {
      display: flex; align-items: center; flex-shrink: 0; padding-left: 16px;
    }
    .pc-new-order-btn { white-space: nowrap; font-weight: 500; }

    /* Basic info group (flex, gap-4, items-center, shrink-0) */
    .pc-basic-info {
      display: flex; align-items: center; gap: 4px; flex-shrink: 0;
    }

    /* Inner Basic info group: > btn + patient icon (flex, gap-4, h-32, items-center) */
    .pc-basic-info-inner {
      display: flex; align-items: center; gap: 4px; height: 32px; flex-shrink: 0;
    }

    /* DS_Icon button 32×32, rounded-6 */
    .pc-icon-btn-32 {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; min-width: 32px;
      border: none; background: none; cursor: pointer;
      border-radius: 6px; padding: 4px; flex-shrink: 0;
    }
    .pc-icon-btn-32:hover { background: #edeeee; }

    .pc-icon-24 { width: 24px; height: 24px; object-fit: contain; display: block; }

    .pc-patient-icon { width: 32px; height: 32px; object-fit: contain; display: block; flex-shrink: 0; }

    /* Patient info text column */
    .pc-patient-col { display: flex; flex-direction: column; justify-content: center; flex-shrink: 0; }

    /* Inter Medium 16px #282c2f */
    .pc-patient-name {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 500;
      line-height: 24px; color: #282c2f;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0;
    }

    /* Inter Regular 12px #64676a */
    .pc-patient-sub {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 400;
      line-height: 16px; color: #64676a;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0;
    }

    /* Chips group: flex, gap-8, items-center, shrink-0 */
    .pc-chips { display: flex; gap: 8px; align-items: center; flex-shrink: 0; flex-wrap: nowrap; overflow: hidden; }

    /* Base chip: h-28, rounded-6, flex items-center, 14px Inter Regular */
    .pc-chip {
      display: flex; align-items: center; gap: 4px;
      height: 28px; padding: 1px 9px;
      border-radius: 6px; border: 1px solid #fff;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      color: #282c2f; white-space: nowrap; flex-shrink: 0;
    }
    /* Red chip — critical alerts: bg #ffced3 (Figma DS_Status-Badge red) */
    .pc-chip-red    { background: #ffced3; }
    /* Orange chip — warnings: bg #ffd8ae (Figma signal-warning-bg) */
    .pc-chip-orange { background: #ffd8ae; }
    /* Green chip — informational: bg #94e4b3 */
    .pc-chip-green  { background: #94e4b3; }

    /* DS_Status-Badge inline icon (two overlapping images) */
    .pc-badge-icon {
      position: relative; display: inline-flex;
      width: 16px; height: 16px; flex-shrink: 0; vertical-align: middle;
    }
    .pc-badge-diamond, .pc-badge-exclaim {
      position: absolute; top: 0; left: 0;
      width: 16px; height: 16px; object-fit: contain;
    }

    /* Address section in banner */
    .pc-banner-addr {
      display: flex; align-items: center; gap: 8px; flex-shrink: 0;
    }
    .pc-addr-col {
      display: flex; flex-direction: column; gap: 0;
    }
    .pc-addr-label {
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 14px; color: #64676a; margin: 0; white-space: nowrap;
    }
    .pc-addr-value {
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 400;
      line-height: 16px; color: #282c2f; margin: 0; white-space: nowrap;
    }
    .pc-addr-divider {
      width: 1px; height: 28px; background: #d1d4df; flex-shrink: 0;
    }

    /* [— removed old address/badge-icon styles comment —] */

    /* ── DS_Main-menu (left column, full height) ────────────────────────── */
    .pc-main-menu {
      width: 80px; min-width: 80px; flex-shrink: 0;
      display: flex; flex-direction: column; gap: 12px; padding: 0;
      background: transparent; overflow-y: auto;
    }
    .pc-menu-group { display: flex; flex-direction: column; gap: 4px; align-items: center; }

    /* DS_menu button: 64×48, rounded-8 */
    .pc-menu-btn {
      width: 64px; height: 48px; flex-shrink: 0;
      border: none; cursor: pointer; border-radius: 8px;
      background: transparent;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 4px; padding: 4px 2px;
    }
    .pc-menu-btn:hover { background: #edeeee; }
    .pc-menu-btn-active { background: #edeeee; }
    .pc-menu-btn-home   { background: #ddddde; }
    .pc-menu-btn-home:hover { background: #babbbd; }

    .pc-menu-icon { width: 24px; height: 24px; object-fit: contain; display: block; flex-shrink: 0; }

    .pc-menu-label {
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 12px; color: #282c2f; text-align: center;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }

    .pc-section-lbl {
      height: 24px; width: 100%;
      display: flex; align-items: center; padding: 0 4px;
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 400;
      line-height: 16px; color: #64676a; white-space: nowrap; overflow: hidden;
    }

    /* ── Content area ────────────────────────────────────────────────────────── */
    .pc-content-area { flex: 1; display: flex; gap: 8px; min-width: 0; overflow: hidden; }

    /* DS_Module container: bg white, border 8px white, p-16, gap-8, drop-shadow, rounded-8 */
    .pc-module-card {
      flex: 1; min-width: 0;
      display: flex; flex-direction: column; gap: 8px;
      background: #fff; border-radius: 8px; border: 8px solid #fff;
      padding: 16px;
      box-shadow: 0 3px 3px rgba(48,52,55,.05); overflow: hidden; min-height: 140px;
    }
    /* When Care Actions is embedded: remove padding so it can use its own layout */
    .pc-module-card-flush { padding: 0 !important; gap: 0 !important; }

    /* Module header row: h-32, flex justify-between */
    .pc-mod-header {
      height: 32px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between;
      padding: 0; gap: 16px;
    }

    /* Module title: Inter Regular 22px */
    .pc-mod-title {
      font-family: 'Inter', sans-serif; font-size: 22px; font-weight: 400;
      line-height: 32px; color: #282c2f; white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis; margin: 0; flex: 1;
    }

    .pc-mod-actions { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }

    /* DS_Replace Me: violet dashed border (Figma: #6870a1) */
    .pc-replace-me {
      flex: 1; min-height: 0;
      border: 1px dashed #6870a1;
      display: flex; align-items: center; justify-content: center;
    }
    .pc-replace-text {
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      line-height: 24px; color: #6870a1; text-align: center; white-space: nowrap;
    }

    /* DS_Side-panel: bg white, drop-shadow, shrink-0, px-6, py-16, rounded-8
       Width = natural content width (icon 32px + 12px h-padding = ~44px).
       "Add info" text with min-w-full + w-min-content wraps to two lines
       at the panel width, giving the appearance of vertical stacked text. */
    .pc-side-panel {
      flex-shrink: 0; width: auto;
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      background: #fff; border-radius: 8px; border: none;
      box-shadow: 0 3px 3px rgba(48,52,55,.05);
      padding: 16px 6px; min-height: 140px;
    }

    /* "Add info" label: Inter Regular 14px, gray, centered, wraps at panel width */
    .pc-side-lbl {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 20px; color: #64676a; text-align: center;
      min-width: 100%; width: min-content; margin: 0;
    }
  `
})
export class PatientContext {
  @Input() patient!: Patient;
  @Input() patientIndex = 0;
  @Output() back = new EventEmitter<void>();

  private readonly modalService  = inject(NgbModal);
  private readonly ordersService = inject(OrdersService);
  activeModule = signal('Journal view');

  // Banner icons
  readonly patientIconImg  = IMG_PATIENT_ICON;
  readonly warnDiamondImg  = IMG_WARNING_DIAMOND;
  readonly warnExclaimImg  = IMG_WARNING_EXCLAIM;
  readonly overflowImg     = IMG_OVERFLOW;
  // Left nav icons
  readonly homeImg         = IMG_HOME;
  readonly journalImg      = IMG_JOURNAL;
  readonly observImg       = IMG_OBSERVATIONS;
  readonly careActImg      = IMG_CARE_ACTIONS;
  // Module header icons
  readonly popoutImg       = IMG_POPOUT;
  readonly closeImg        = IMG_CLOSE;
  // Side-panel icon
  readonly addInfoImg      = IMG_ADDINFO;

  readonly patientModules = PATIENT_MODULES;

  get detail(): PatientDetail {
    return MOCKED_DETAILS[this.patientIndex % MOCKED_DETAILS.length];
  }

  get currentPatientProfile(): { name: string; pid: string } {
    return {
      name: `${this.patient.firstName} ${this.patient.lastName}`,
      pid: this.patient.personalNumber,
    };
  }

  openCreateOrder(): void {
    const ref = this.modalService.open(CreateOrderModal, {
      size: 'xl',
      scrollable: true,
      centered: true,
    });
    ref.componentInstance.patient = this.currentPatientProfile;
    ref.closed.subscribe((result: CreatedOrder) => {
      this.ordersService.addOrder(result, this.currentPatientProfile);
      this.activeModule.set('Care Actions');
    });
  }
}

