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
import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import type { Patient } from '../recent-patients/recent-patients';

// ── Fresh Figma asset URLs — fetched 7 May 2026 (expire after 7 days) ─────────
// Banner
// ── Asset URLs refreshed 7 May 2026 (expire 14 May 2026) ───────────────────────
const IMG_ARROW_RIGHT      = 'https://www.figma.com/api/mcp/asset/0a3f4fb6-052b-46ca-a07e-62e6e1519f07'; // imgIconPaths10 — Arrow small right
const IMG_PATIENT_ICON     = 'https://www.figma.com/api/mcp/asset/c8f8feeb-f797-4450-8fbc-66835c673a24'; // imgDsPatientIcon — patient avatar
const IMG_WARNING_DIAMOND  = 'https://www.figma.com/api/mcp/asset/2560b7dd-7fb7-4fe5-832f-90c600daa8f4'; // imgVector — DS_Status-Badge diamond
const IMG_WARNING_EXCLAIM  = 'https://www.figma.com/api/mcp/asset/6bf3c19e-72be-4789-a439-d1bb89439009'; // imgUnion3896 — exclamation
const IMG_OVERFLOW         = 'https://www.figma.com/api/mcp/asset/12f732c1-3b76-489b-aa71-4c3248e09c69'; // imgVector1 — Overflow ⋮
// Left nav
const IMG_HOME             = 'https://www.figma.com/api/mcp/asset/c226ba7f-24de-41c2-a083-5b39fdfc0b0b'; // imgIconPaths2 — Dashboard
const IMG_JOURNAL          = 'https://www.figma.com/api/mcp/asset/8b8f8b0a-6f3f-4f31-8691-95c0ef71e2c9'; // imgIconPaths3 — Journal view
const IMG_OBSERVATIONS     = 'https://www.figma.com/api/mcp/asset/92ed2b16-0229-4b14-9b05-2725506a42df'; // imgIconPaths4 — Observations
const IMG_CARE_ACTIONS     = 'https://www.figma.com/api/mcp/asset/a9717a31-3fe5-419b-b7e4-4d0b2565feb2'; // imgIconPaths5 — Item 3
const IMG_ITEM4            = 'https://www.figma.com/api/mcp/asset/42d34000-b896-4dae-b214-2e27bf8c2ad3'; // imgIconPaths6 — Item 4
const IMG_ITEM5            = 'https://www.figma.com/api/mcp/asset/130e4beb-7ea0-412a-b816-223b1e0a687b'; // imgIconPaths7 — Item 5
const IMG_ITEM6            = 'https://www.figma.com/api/mcp/asset/e74b637e-762f-48b9-a592-03461b25a4e1'; // imgIconPaths8 — Item 6
const IMG_ITEM7            = 'https://www.figma.com/api/mcp/asset/7ab9dc07-4260-451c-bae3-d9c3944eb139'; // imgIconPaths9 — Item 7
// Module container header
const IMG_POPOUT           = 'https://www.figma.com/api/mcp/asset/bab68e64-d66c-4776-8139-3853f3bba8b8'; // imgIconPaths11 — pop-out
const IMG_CLOSE            = 'https://www.figma.com/api/mcp/asset/c6e2985d-f95d-469f-bac9-0952a4eefb90'; // imgIconPaths12 — close ×
// Side-panel
const IMG_ADDINFO          = 'https://www.figma.com/api/mcp/asset/698de245-946f-45fe-84df-d8913837700a'; // imgIconPaths13 — Signature

interface PatientDetail {
  age: number;
  sex: string;
  address: string;
  zipCity: string;
  phone: string;
  unit: string;
  badges: { label: string; kind: 'alert' | 'warning' }[];
}

const MOCKED_DETAILS: PatientDetail[] = [
  { age: 79, sex: 'Mann',   address: 'Fjordveien 12',   zipCity: '0250 Oslo',     phone: '+47 123 45 678', unit: 'KAD-avdeling institusjon, Rom 234', badges: [{ label: 'HLR-', kind: 'alert' }, { label: 'Corona-19', kind: 'warning' }] },
  { age: 63, sex: 'Kvinne', address: 'Strandgata 4',    zipCity: '5003 Bergen',   phone: '+47 456 78 901', unit: 'Sengepost, Rom 112',                badges: [] },
  { age: 55, sex: 'Mann',   address: 'Parkveien 22',    zipCity: '0350 Oslo',     phone: '+47 234 56 789', unit: 'Kirurg, Rom 307',                   badges: [{ label: 'Allergi', kind: 'warning' }] },
  { age: 81, sex: 'Kvinne', address: 'Torvet 8',        zipCity: '7013 Trondheim',phone: '+47 345 67 890', unit: 'Geriatri, Rom 215',                 badges: [{ label: 'HLR-', kind: 'alert' }] },
  { age: 37, sex: 'Kvinne', address: 'Solberglien 3',   zipCity: '0491 Oslo',     phone: '+47 567 89 012', unit: 'Poliklinikk, Rom 102',              badges: [] },
  { age: 42, sex: 'Mann',   address: 'Bergstien 15',    zipCity: '5020 Bergen',   phone: '+47 678 90 123', unit: 'Kardiologi, Rom 420',               badges: [] },
  { age: 29, sex: 'Mann',   address: 'Markveien 41',    zipCity: '0554 Oslo',     phone: '+47 789 01 234', unit: 'Ortopedi, Rom 311',                 badges: [] },
  { age: 52, sex: 'Kvinne', address: 'Storgata 7',      zipCity: '3015 Drammen',  phone: '+47 890 12 345', unit: 'Nevrologi, Rom 208',                badges: [] },
  { age: 70, sex: 'Kvinne', address: 'Leirfossveien 2', zipCity: '7038 Trondheim',phone: '+47 901 23 456', unit: 'Medisin, Rom 119',                  badges: [] },
  { age: 66, sex: 'Mann',   address: 'Kongsveien 9',    zipCity: '1177 Oslo',     phone: '+47 012 34 567', unit: 'Medisin, Rom 203',                  badges: [] },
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
  imports: [NgIf, NgFor],
  template: `
    <div class="pc-shell">

      <!-- ────────────────────────────────────────────────────────────────────
           DS_context-banner  (Figma: bg white, px-16, h-64, drop-shadow)
           flex, items-center, justify-between
      ──────────────────────────────────────────────────────────────────────── -->
      <div class="pc-banner">

        <!-- LEFT SIDE: flex, flex-1, gap-16, h-64, items-center ─────────── -->
        <div class="pc-banner-left">

          <!-- Basic info group (Figma: flex, gap-4, items-center, shrink-0) -->
          <div class="pc-basic-info">

            <!-- Patient info text column (flex-col, items-start, whitespace-nowrap) -->
            <div class="pc-patient-col">
              <!-- Inter Medium 16px #282c2f -->
              <p class="pc-patient-name">
                {{ patient.firstName }} {{ patient.lastName }} {{ patient.personalNumber }} ({{ detail.age }}år – {{ detail.sex }})
              </p>
              <!-- Inter Regular 12px #64676a -->
              <p class="pc-patient-sub">Lifecare ID, {{ detail.unit }}</p>
            </div>

          </div><!-- /Basic info -->

          <!-- Chips group (flex, gap-8, items-center, shrink-0) — only if patient has badges -->
          <div class="pc-chips" *ngIf="detail.badges.length > 0">
            <ng-container *ngFor="let b of detail.badges">

              <!-- Alert chip (HLR-): bg #ff9c9c, border white, h-28, px-9, py-1, rounded-6 -->
              <div *ngIf="b.kind === 'alert'" class="pc-chip pc-chip-alert">{{ b.label }}</div>

              <!-- Warning chip (Corona-19): bg #ffe9b1, border #282c2f, h-28, px-8, rounded-6 -->
              <div *ngIf="b.kind === 'warning'" class="pc-chip pc-chip-warning">
                <!-- DS_Status-Badge 16×16: diamond shape + exclamation overlay -->
                <!-- ASSUMPTION: Figma uses two stacked asset images (imgVector rotated 45° + imgUnion3896 centered) -->
                <div class="pc-status-badge" aria-hidden="true">
                  <img [src]="warnDiamondImg" alt="" class="pc-status-diamond" />
                  <img [src]="warnExclaimImg" alt="" class="pc-status-exclaim" />
                </div>
                {{ b.label }}
              </div>

            </ng-container>
          </div><!-- /Chips -->

          <!-- Address group (flex, gap-16, items-center, px-16, shrink-0) -->
          <div class="pc-address-row">
            <!-- Tall divider: 68px height — Figma imgLine2 (vertical segment) -->
            <div class="pc-divider pc-divider-tall"></div>
            <div class="pc-addr-col">
              <span class="pc-addr-label">Address</span>
              <span class="pc-addr-val">{{ detail.address }}</span>
            </div>
            <!-- Short divider: 43px height — Figma imgLine6 -->
            <div class="pc-divider pc-divider-short"></div>
            <div class="pc-addr-col">
              <span class="pc-addr-label">Zip, City</span>
              <span class="pc-addr-val">{{ detail.zipCity }}</span>
            </div>
            <div class="pc-divider pc-divider-short"></div>
            <div class="pc-addr-col">
              <span class="pc-addr-label">Phone</span>
              <span class="pc-addr-val">{{ detail.phone }}</span>
            </div>
            <!-- Empty spacer: w-83, h-32 (Figma: item 4 in address group) -->
            <div class="pc-addr-spacer"></div>
          </div><!-- /Address -->

        </div><!-- /Banner left -->

        <!-- RIGHT SIDE: hidden until correct icon assets load -->

      </div><!-- /DS_context-banner -->

      <!-- ── Page body ─────────────────────────────────────────────────────────── -->
      <div class="pc-page">

        <!-- DS_Main-menu: 64px wide, icon+label nav buttons -->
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

        <!-- Content area: DS_Module container + DS_Side-panel ─────────── -->
        <div class="pc-content-area">

          <!-- DS_Module container: bg white, border 8px white, drop-shadow, rounded-8 -->
          <div class="pc-module-card">

            <!-- title and icons row (h-32) -->
            <div class="pc-mod-header">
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

            <!-- DS_Replace Me placeholder -->
            <div class="pc-replace-me">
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
      </div>
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; overflow: hidden; }

    /* ── Shell ───────────────────────────────────────────────────────────────── */
    .pc-shell { display: flex; flex-direction: column; flex: 1; overflow: hidden; background: transparent; }

    /* ── DS_context-banner ───────────────────────────────────────────────────── */
    /* Figma: bg white, px-16, h auto (left side h-64), drop-shadow */
    .pc-banner {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 16px; flex-shrink: 0;
      background: #fff;
      box-shadow: 0 3px 3px rgba(48,52,55,.05);
    }

    /* Left side: flex-1, gap-16, h-64, items-center */
    .pc-banner-left {
      display: flex; align-items: center; gap: 16px;
      height: 64px; flex: 1; min-width: 0; overflow: hidden;
    }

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

    /* Patient info text column */
    .pc-patient-col { display: flex; flex-direction: column; justify-content: center; flex: 1; min-width: 0; }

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
    .pc-chips { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }

    /* Base chip: h-28, rounded-6, flex items-center, 14px Inter Regular */
    .pc-chip {
      display: flex; align-items: center; gap: 4px;
      height: 28px; padding: 1px 9px;
      border-radius: 6px; border: 1px solid transparent;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      color: #282c2f; white-space: nowrap; flex-shrink: 0;
    }
    /* Alert chip (HLR-): bg #ff9c9c, border white */
    .pc-chip-alert { background: #ff9c9c; border-color: #fff; padding: 1px 9px; }
    /* Warning chip (Corona-19): bg #ffe9b1, border #282c2f, px-8 */
    .pc-chip-warning { background: #ffe9b1; border-color: #282c2f; padding: 1px 8px; }

    /* DS_Status-Badge 16×16 (relative container) */
    .pc-status-badge { position: relative; width: 16px; height: 16px; flex-shrink: 0; }
    /* Diamond shape: 12.8×12.8, rotated 45°, centered */
    .pc-status-diamond {
      position: absolute; top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(45deg);
      width: 12.8px; height: 12.8px; display: block;
    }
    /* Exclamation: 2×8px, centered over diamond */
    .pc-status-exclaim {
      position: absolute; top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      width: 2px; height: 8px; display: block;
    }

    /* Address group: flex, gap-16, items-center, px-16, shrink-0 */
    .pc-address-row {
      display: flex; align-items: center; gap: 16px;
      padding: 0 16px; flex-shrink: 0;
    }

    /* Vertical dividers — Figma: imgLine2 (68px) and imgLine6 (43px) rendered as CSS */
    .pc-divider { width: 1px; flex-shrink: 0; background: #cbcccd; }
    .pc-divider-tall  { height: 44px; }  /* capped to fit 64px banner height */
    .pc-divider-short { height: 32px; }

    .pc-addr-col { display: flex; flex-direction: column; color: #64676a; flex-shrink: 0; }
    /* Label: Inter Bold 12px */
    .pc-addr-label { font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 700; line-height: 16px; }
    /* Value: Inter Regular 14px */
    .pc-addr-val { font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400; line-height: 20px; white-space: nowrap; }

    /* Empty spacer: w-83, h-32 (Figma item 4 in address group) */
    .pc-addr-spacer { width: 83px; height: 32px; flex-shrink: 0; }

    /* ── Page body ───────────────────────────────────────────────────────────── */
    /* Background matches Figma DS_Canvas: light gray so white rounded cards are visible */
    .pc-page { display: flex; flex: 1; overflow: hidden; padding: 8px; gap: 4px; background: #f0f0f0; }

    /* ── DS_Main-menu ────────────────────────────────────────────────────────── */
    .pc-main-menu {
      width: 80px; min-width: 80px; flex-shrink: 0;
      display: flex; flex-direction: column; gap: 12px; padding: 0;
      background: transparent; overflow-y: auto;
    }
    .pc-menu-group { display: flex; flex-direction: column; gap: 4px; align-items: center; }

    /* DS_menu button: 64×48, rounded-8 */
    .pc-menu-btn {
      position: relative;
      width: 64px; height: 48px; flex-shrink: 0;
      border: none; cursor: pointer; border-radius: 8px;
      background: transparent;
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
      padding: 6px 0 0;
    }
    .pc-menu-btn:hover { background: #edeeee; }
    .pc-menu-btn-active { background: #edeeee; }
    .pc-menu-btn-home   { background: #ddddde; }
    .pc-menu-btn-home:hover { background: #babbbd; }

    .pc-menu-icon { width: 24px; height: 24px; object-fit: contain; display: block; flex-shrink: 0; }

    .pc-menu-label {
      position: absolute; bottom: 6px; left: 0; right: 0;
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 16px; color: #282c2f; text-align: center;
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

  activeModule = signal('Journal view');

  // Banner icons
  readonly arrowRightImg   = IMG_ARROW_RIGHT;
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
}

