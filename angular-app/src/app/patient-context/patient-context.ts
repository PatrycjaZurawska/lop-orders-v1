// ██████████████████████████████████████████████████████████████████████████████
// PARTIAL LOCK — approved by PO on 13 May 2026
// The following regions are FROZEN and must NOT be modified without PO sign-off:
//   1. Top navigation bar (app-header) — locked in app-header.ts
//   2. Patient banner (DS_context-banner) — see LOCKED REGION below
//   3. Side panel (Component 2 / DS_Side-panel) — see LOCKED REGION below
// ██████████████████████████████████████████████████████████████████████████████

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
  weight?: number;
  height?: number;
  bloodGroup?: string;
  chips: { label: string; kind: 'red' | 'orange' | 'green' }[];
  address?: string;
  city?: string;
  phone?: string;
}

const MOCKED_DETAILS: PatientDetail[] = [
  { age: 79, sex: 'Mann',   weight: 75,   height: 175, bloodGroup: 'A+',  unit: 'Notaufnahme, Raum 234, TD Laura 88643, SD Corinne 88630', address: 'Dornacherstrasse 192', city: '4053 Basel', phone: '+41 61 281 23 45', chips: [{ label: 'Reanimation: Nein', kind: 'red' }, { label: 'IPS: Nein', kind: 'red' }, { label: 'Allergi: Penicillin', kind: 'red' }, { label: 'Mangelernährung', kind: 'orange' }, { label: 'Sturzrisiko', kind: 'orange' }, { label: 'Patientenverfügung', kind: 'green' }] },
  { age: 63, sex: 'Frau',   weight: 65,   height: 163, bloodGroup: 'B+',  unit: 'Sengepost, Raum 112', chips: [] },
  { age: 55, sex: 'Mann',   weight: 82,   height: 180, bloodGroup: 'O+',  unit: 'Kirurg, Raum 307, TD Lars 88643', chips: [{ label: 'Allergi: Penicillin', kind: 'red' }, { label: 'Sturzrisiko', kind: 'orange' }] },
  { age: 81, sex: 'Frau',   weight: 58,   height: 155, bloodGroup: 'AB+', unit: 'Geriatri, Raum 215', chips: [{ label: 'HLR-', kind: 'red' }, { label: 'Dekubitusrisiko', kind: 'orange' }, { label: 'Patientenverfügung', kind: 'green' }] },
  { age: 37, sex: 'Frau',   weight: 62,   height: 168, bloodGroup: 'A-',  unit: 'Poliklinikk, Raum 102', chips: [] },
  { age: 42, sex: 'Mann',   weight: 88,   height: 183, bloodGroup: 'O+',  unit: 'Kardiologi, Raum 420', chips: [{ label: 'Allergi: Aspirin', kind: 'red' }] },
  { age: 29, sex: 'Mann',   weight: 78,   height: 178, bloodGroup: 'B+',  unit: 'Ortopedi, Raum 311', chips: [] },
  { age: 52, sex: 'Frau',   weight: 70,   height: 165, bloodGroup: 'A+',  unit: 'Nevrologi, Raum 208', chips: [{ label: 'Mangelernährung', kind: 'orange' }] },
  { age: 70, sex: 'Frau',   weight: 55,   height: 158, bloodGroup: 'O-',  unit: 'Medisin, Raum 119', chips: [{ label: 'HLR-', kind: 'red' }, { label: 'Sturzrisiko', kind: 'orange' }] },
  { age: 66, sex: 'Mann',   weight: 80,   height: 172, bloodGroup: 'A+',  unit: 'Medisin, Raum 203', chips: [] },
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
  imports: [NgIf, NgFor, CareActions],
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
        </div>

        <!-- Group 3: Patient modules (Items 4-7 + Care Actions) -->
        <div class="pc-menu-group">
          <div class="pc-section-lbl">Patient modules</div>
          <button class="pc-menu-btn" [class.pc-menu-btn-active]="activeModule() === 'Care Actions'"
                  (click)="activeModule.set('Care Actions')" aria-label="Care Actions">
            <img [src]="careActImg" alt="" class="pc-menu-icon" />
            <span class="pc-menu-label">Care Act...</span>
          </button>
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

        <!-- ╔══════════════════════════════════════════════════════════════╗ -->
        <!-- ║  LOCKED REGION — Patient Banner (DS_context-banner)          ║ -->
        <!-- ║  Approved by PO 13 May 2026. Do NOT modify without sign-off. ║ -->
        <!-- ╚══════════════════════════════════════════════════════════════╝ -->
        <div class="pc-banner">

          <!-- LEFT SIDE -->
          <div class="pc-banner-left">

            <!-- Patient avatar icon (DS-patient-icon 32×32, inline SVG from design system) -->
            <div class="pc-basic-info">
              <div class="pc-basic-info-inner">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" class="pc-patient-icon" aria-hidden="true">
                  <path d="M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z" fill="#F4E5DD"/>
                  <path d="M19.5508 12.0753C19.5508 12.7775 19.3425 13.4639 18.9524 14.0478C18.5623 14.6317 18.0078 15.0867 17.359 15.3554C16.7103 15.6242 15.9964 15.6945 15.3077 15.5575C14.619 15.4205 13.9864 15.0823 13.4898 14.5858C12.9933 14.0893 12.6552 13.4567 12.5182 12.768C12.3812 12.0792 12.4515 11.3654 12.7202 10.7166C12.9889 10.0679 13.444 9.51338 14.0279 9.12325C14.6117 8.73313 15.2982 8.5249 16.0004 8.5249C16.4666 8.5249 16.9283 8.61674 17.359 8.79516C17.7898 8.97358 18.1812 9.23511 18.5109 9.56479C18.8405 9.89448 19.1021 10.2859 19.2805 10.7166C19.4589 11.1474 19.5508 11.6091 19.5508 12.0753Z" fill="#D59779"/>
                  <path d="M18.2785 23.4791H13.7161C11.8297 23.4791 10.3001 22.1719 10.3001 20.5631C10.2953 18.4159 12.3329 16.6727 14.8513 16.6687H17.1425C19.6601 16.6687 21.7025 18.4119 21.7025 20.5583C21.7025 22.1663 20.1729 23.4703 18.2865 23.4703" fill="#EACBBB"/>
                </svg>
              </div>
              <div class="pc-patient-col">
                <p class="pc-patient-name">{{ patientNameLine }}</p>
                <p class="pc-patient-sub">{{ detail.unit }}</p>
              </div>
            </div><!-- /Basic info -->

          </div><!-- /Banner left -->

          <!-- RIGHT: overflow ⋮ icon button -->
          <div class="pc-banner-right">
            <button type="button" class="pc-icon-btn-32" aria-label="More options">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M12 19.5C12.8284 19.5 13.5 18.8284 13.5 18C13.5 17.1716 12.8284 16.5 12 16.5C11.1716 16.5 10.5 17.1716 10.5 18C10.5 18.8284 11.1716 19.5 12 19.5Z" fill="#282C2F"/>
                <path d="M12 13.5C12.8284 13.5 13.5 12.8284 13.5 12C13.5 11.1716 12.8284 10.5 12 10.5C11.1716 10.5 10.5 11.1716 10.5 12C10.5 12.8284 11.1716 13.5 12 13.5Z" fill="#282C2F"/>
                <path d="M12 7.5C12.8284 7.5 13.5 6.82843 13.5 6C13.5 5.17157 12.8284 4.5 12 4.5C11.1716 4.5 10.5 5.17157 10.5 6C10.5 6.82843 11.1716 7.5 12 7.5Z" fill="#282C2F"/>
              </svg>
            </button>
          </div>

        </div><!-- /DS_context-banner — END LOCKED REGION -->

        <!-- Content area: DS_Module container + DS_Side-panel ──────────── -->
        <div class="pc-content-area">

          <!-- DS_Module container: bg white, border 8px white, drop-shadow, rounded-8 -->
          <div class="pc-module-card" [class.pc-module-card-flush]="activeModule() === 'Care Actions' || activeModule() === 'Journal view'">

            <!-- title and icons row (h-32): hidden when Care Actions or Journal view is active -->
            <div class="pc-mod-header" *ngIf="activeModule() !== 'Care Actions' && activeModule() !== 'Journal view'">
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

            <!-- Dashboard — shown for Journal view -->
            <div class="pc-dashboard" *ngIf="activeModule() === 'Journal view'">

              <!-- Col 1: Risks · Medication · Triage -->
              <div class="pc-db-col">

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Risks</div>
                  <div class="pc-db-risk-item pc-db-risk-item--critical">
                    <div class="pc-db-risk-left">
                      <div class="pc-db-risk-title-row">
                        <span class="pc-db-risk-icon">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 2L18 17H2L10 2Z" fill="#E07000" stroke="#E07000" stroke-width="1" stroke-linejoin="round"/><path d="M10 8v4" stroke="white" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="14.5" r="0.85" fill="white"/></svg>
                        </span>
                        <span class="pc-db-risk-label">Critical risk</span>
                      </div>
                      <span class="pc-db-risk-sub">Penicillin allergy</span>
                    </div>
                    <span class="pc-db-risk-date">10.06.2024</span>
                  </div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Medication</div>
                  <div class="pc-db-med-subtitle">Regular</div>
                  <table class="pc-db-med-table">
                    <tr><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Amlodipine</td><td class="pc-db-med-dose">5 mg 1×1</td></tr>
                    <tr><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Atorvastatin</td><td class="pc-db-med-dose">20 mg 1×1</td></tr>
                    <tr><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Empagliflozin</td><td class="pc-db-med-dose">10 mg 1×1</td></tr>
                    <tr><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Metformin</td><td class="pc-db-med-dose">500 mg 2×1</td></tr>
                  </table>
                  <div class="pc-db-card-footer">Provided by Better Medications</div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Triage</div>
                  <div class="pc-db-triage-row">
                    <span class="pc-db-triage-badge">4</span>
                    <span class="pc-db-triage-text">Mild URTI. Sore throat. No cough or SOB. Self-resolving.</span>
                    <span class="pc-db-triage-date">22.01.2024</span>
                  </div>
                </div>

              </div>

              <!-- Col 2: Journal View · Observations -->
              <div class="pc-db-col">

                <div class="pc-db-card">
                  <div class="pc-db-card-title-row">
                    <span class="pc-db-card-title">Journal View</span>
                    <span class="pc-db-toggle-label">From unit</span>
                    <span class="pc-db-toggle pc-db-toggle--on"></span>
                  </div>
                  <div class="pc-db-jv-section-label">Latest own entry</div>
                  <div class="pc-db-jv-row pc-db-jv-row--own">
                    <span class="pc-db-jv-date">22.01.2024</span>
                    <span class="pc-db-jv-type">TRI</span>
                    <span class="pc-db-jv-desc">Mild URTI. Sore throat. N...</span>
                  </div>
                  <div class="pc-db-jv-section-label">Latest entries</div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">01.09.2024</span><span class="pc-db-jv-type">MED</span><span class="pc-db-jv-desc">Treatment Adjustment –...</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">22.01.2024</span><span class="pc-db-jv-type">TRI</span><span class="pc-db-jv-desc">Mild URTI. Sore throat. N...</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">21.06.2024</span><span class="pc-db-jv-type">MED</span><span class="pc-db-jv-desc">Follow-Up – Improved BP...</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">05.03.2023</span><span class="pc-db-jv-type">DIA</span><span class="pc-db-jv-desc">Medication Initiation – Ra...</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">03.02.2023</span><span class="pc-db-jv-type">TRI</span><span class="pc-db-jv-desc">Initial Assessment – Diab...</span></div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Observations</div>
                  <table class="pc-db-obs-table">
                    <colgroup><col style="width:auto"><col style="width:12px"><col style="width:72px"><col style="width:52px"></colgroup>
                    <tr><td class="pc-db-obs-name">Systolic</td><td class="pc-db-obs-dot">●</td><td class="pc-db-obs-val">131 mm[Hg]</td><td class="pc-db-obs-date">5.5.23</td></tr>
                    <tr><td class="pc-db-obs-name">Diastolic</td><td class="pc-db-obs-dot">●</td><td class="pc-db-obs-val">85 mm[Hg]</td><td class="pc-db-obs-date">5.5.23</td></tr>
                    <tr><td class="pc-db-obs-name">Pulse rate</td><td></td><td class="pc-db-obs-val">54 /min</td><td class="pc-db-obs-date">5.5.23</td></tr>
                    <tr><td class="pc-db-obs-name">Height</td><td class="pc-db-obs-dot">●</td><td class="pc-db-obs-val">163 cm</td><td class="pc-db-obs-date">23.4.23</td></tr>
                    <tr><td class="pc-db-obs-name">Weight</td><td class="pc-db-obs-dot">●</td><td class="pc-db-obs-val">84 kg</td><td class="pc-db-obs-date">26.4.23</td></tr>
                    <tr><td class="pc-db-obs-name">BMI</td><td></td><td class="pc-db-obs-val">31.2</td><td class="pc-db-obs-date">23.4.23</td></tr>
                    <tr><td class="pc-db-obs-name">Waist circumference</td><td class="pc-db-obs-dot">●</td><td class="pc-db-obs-val">84 cm</td><td class="pc-db-obs-date">19.4.23</td></tr>
                    <tr><td class="pc-db-obs-name pc-db-obs-truncate">Tobacco smoking summa...</td><td></td><td class="pc-db-obs-val pc-db-obs-truncate">Significant passive smoki...</td><td class="pc-db-obs-date">2.5.23</td></tr>
                  </table>
                </div>

              </div>

              <!-- Col 3: Diagnoses · Images and Documents -->
              <div class="pc-db-col">

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Diagnoses</div>
                  <table class="pc-db-diag-table">
                    <colgroup><col class="col-code"><col class="col-name"><col class="col-date"></colgroup>
                    <thead><tr><th colspan="2">Long term Diagnoses (4)</th><th>Entered</th></tr></thead>
                    <tbody>
                      <tr><td>I10</td><td class="pc-db-diag-name">Essential (primary) hypert...</td><td class="pc-db-diag-date">01.03.2024</td></tr>
                      <tr><td>E112</td><td class="pc-db-diag-name">Type 2 Diabetes Mellitus</td><td class="pc-db-diag-date">01.03.2024</td></tr>
                    </tbody>
                    <thead><tr><th colspan="2">Visit diagnoses</th><th>Visited</th></tr></thead>
                    <tbody>
                      <tr><td>Z72.3</td><td class="pc-db-diag-name">Lack of physical exercise</td><td class="pc-db-diag-date">01.01.2024</td></tr>
                    </tbody>
                  </table>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title-row">
                    <span class="pc-db-card-title">Images and Documents</span>
                    <span class="pc-db-count-badge">0</span>
                  </div>
                </div>

              </div>

              <!-- Col 4: LAB · Orders · Discharge summary -->
              <div class="pc-db-col">

                <div class="pc-db-card">
                  <div class="pc-db-card-title-row">
                    <span class="pc-db-card-title">LAB</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M12 3H13a1 1 0 011 1v9a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1h1M8 1v8M5.5 6.5L8 9l2.5-2.5" stroke="#282c2f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </div>
                  <div class="pc-db-card-footer">Provided by Basel Lab app</div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title-row">
                    <span class="pc-db-card-title">Orders</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M12 3H13a1 1 0 011 1v9a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1h1M8 1v8M5.5 6.5L8 9l2.5-2.5" stroke="#282c2f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </div>
                  <div class="pc-db-orders-row"><span>New order</span><span class="pc-db-orders-count">0</span></div>
                  <div class="pc-db-orders-row"><span>Ongoing order</span><span class="pc-db-orders-count">0</span></div>
                  <div class="pc-db-card-footer">Provided by Basel Orders app</div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Discharge summary</div>
                  <div class="pc-db-discharge-item">Discharge summary</div>
                  <div class="pc-db-discharge-item">Referral additional requests</div>
                  <div class="pc-db-discharge-item">Returned referrals</div>
                </div>

              </div>

            </div><!-- /.pc-dashboard -->

            <!-- DS_Replace Me placeholder for all other non-Care-Actions modules -->
            <div class="pc-replace-me" *ngIf="activeModule() !== 'Care Actions' && activeModule() !== 'Journal view'">
              <!-- ASSUMPTION: Figma DS_Replace Me node shows violet dashed border with centered violet text -->
              <span class="pc-replace-text">Replace me</span>
            </div>
          </div>

          <!-- ╔══════════════════════════════════════════════════════════════╗ -->
          <!-- ║  LOCKED REGION — Side Panel (Component 2 / DS_Side-panel)   ║ -->
          <!-- ║  Approved by PO 13 May 2026. Do NOT modify without sign-off. ║ -->
          <!-- ╚══════════════════════════════════════════════════════════════╝ -->
          <div class="pc-side-panel">

            <!-- Add info: non-interactive, Signature icon -->
            <div class="pc-side-item">
              <div class="pc-icon-btn-32" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.50005 20.75C3.30014 20.7501 3.10312 20.7023 2.92551 20.6106C2.7479 20.5188 2.59488 20.3858 2.4793 20.2227C2.36371 20.0596 2.28892 19.8712 2.26121 19.6732C2.2335 19.4753 2.25368 19.2735 2.32005 19.085L4.12505 13.96C4.26087 13.5703 4.48308 13.2165 4.77505 12.925L14.705 2.99996C15.0524 2.65179 15.4651 2.37556 15.9194 2.18709C16.3737 1.99862 16.8607 1.90161 17.3525 1.90161C17.8444 1.90161 18.3314 1.99862 18.7857 2.18709C19.24 2.37556 19.6526 2.65179 20 2.99996C20.349 3.34745 20.6258 3.76042 20.8147 4.21518C21.0037 4.66993 21.1009 5.15752 21.1009 5.64996C21.1009 6.14239 21.0037 6.62998 20.8147 7.08474C20.6258 7.53949 20.349 7.95247 20 8.29996L10.075 18.225C9.78349 18.5169 9.42966 18.7391 9.04005 18.875L3.91505 20.68C3.78126 20.725 3.6412 20.7486 3.50005 20.75ZM17.355 3.39496C17.0595 3.39439 16.7669 3.45244 16.494 3.56572C16.221 3.67901 15.9733 3.8453 15.765 4.05496L5.83505 14C5.70105 14.1312 5.59997 14.2922 5.54005 14.47L3.91005 19.09L8.54505 17.46C8.72277 17.4 8.88382 17.299 9.01505 17.165L18.945 7.23496C19.1543 7.02639 19.3203 6.77859 19.4336 6.50574C19.5468 6.2329 19.6051 5.94038 19.6051 5.64496C19.6051 5.34953 19.5468 5.05701 19.4336 4.78417C19.3203 4.51132 19.1543 4.26352 18.945 4.05496C18.7368 3.8453 18.4891 3.67901 18.2161 3.56572C17.9432 3.45244 17.6505 3.39439 17.355 3.39496ZM18.5 20.75H12.5C12.3011 20.75 12.1104 20.6709 11.9697 20.5303C11.8291 20.3896 11.75 20.1989 11.75 20C11.75 19.801 11.8291 19.6103 11.9697 19.4696C12.1104 19.329 12.3011 19.25 12.5 19.25H18.5C18.699 19.25 18.8897 19.329 19.0304 19.4696C19.171 19.6103 19.25 19.801 19.25 20C19.25 20.1989 19.171 20.3896 19.0304 20.5303C18.8897 20.6709 18.699 20.75 18.5 20.75Z" fill="#282C2F"/>
                </svg>
              </div>
              <p class="pc-side-lbl">Add info</p>
            </div>

            <!-- New order: interactive button, clipboard-check icon -->
            <button type="button" class="pc-side-item" (click)="openCreateOrder()" aria-label="New order">
              <div class="pc-icon-btn-32">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.6161 15.6057C10.7379 15.6555 10.8684 15.6807 11 15.6799C11.2582 15.6869 11.509 15.5937 11.7 15.4199L15.06 12.0599C15.1992 11.9187 15.2773 11.7283 15.2773 11.5299C15.2773 11.3316 15.1992 11.1412 15.06 10.9999C14.9907 10.9298 14.9082 10.8741 14.8172 10.8361C14.7262 10.7981 14.6286 10.7785 14.53 10.7785C14.4314 10.7785 14.3338 10.7981 14.2428 10.8361C14.1518 10.8741 14.0693 10.9298 14 10.9999L11 13.9999L9.78 12.7399C9.71134 12.6663 9.62854 12.6072 9.53654 12.5662C9.44454 12.5252 9.34523 12.5031 9.24453 12.5013C9.14382 12.4996 9.0438 12.5181 8.95041 12.5558C8.85702 12.5935 8.77219 12.6497 8.70097 12.7209C8.62975 12.7921 8.5736 12.877 8.53588 12.9703C8.49816 13.0637 8.47964 13.1638 8.48141 13.2645C8.48319 13.3652 8.50523 13.4645 8.54622 13.5565C8.58722 13.6485 8.64632 13.7313 8.72001 13.7999L10.29 15.3899C10.3834 15.4826 10.4943 15.5559 10.6161 15.6057Z" fill="#282C2F"/>
                  <path fill-rule="evenodd" clip-rule="evenodd" d="M5.34835 20.6516C6.05161 21.3549 7.00544 21.7499 8 21.7499H16C16.9946 21.7499 17.9484 21.3549 18.6517 20.6516C19.3549 19.9483 19.75 18.9945 19.75 17.9999V6.99994C19.75 6.00538 19.3549 5.05155 18.6517 4.34829C17.9484 3.64503 16.9946 3.24994 16 3.24994H14.12C13.9644 2.81217 13.677 2.43332 13.2974 2.1654C12.9178 1.89749 12.4646 1.75366 12 1.75366C11.5354 1.75366 11.0822 1.89749 10.7026 2.1654C10.323 2.43332 10.0356 2.81217 9.88 3.24994H8C7.00544 3.24994 6.05161 3.64503 5.34835 4.34829C4.64509 5.05155 4.25 6.00538 4.25 6.99994V17.9999C4.25 18.9945 4.64509 19.9483 5.34835 20.6516ZM7.255 4.8783C6.94021 4.98933 6.65097 5.16991 6.41047 5.41041C5.9888 5.83208 5.75132 6.40361 5.75 6.99994V17.9999C5.75132 18.5963 5.9888 19.1678 6.41047 19.5895C6.83214 20.0111 7.40367 20.2486 8 20.2499H16C16.5963 20.2486 17.1679 20.0111 17.5895 19.5895C18.0112 19.1678 18.2487 18.5963 18.25 17.9999V6.99994C18.2487 6.40361 18.0112 5.83208 17.5895 5.41041C17.3516 5.17246 17.0659 4.99317 16.755 4.88186V6.75494C16.7537 7.28451 16.5424 7.79193 16.1675 8.16592C15.7925 8.53991 15.2846 8.74994 14.755 8.74994H9.255C8.72457 8.74994 8.21586 8.53923 7.84079 8.16415C7.46572 7.78908 7.255 7.28037 7.255 6.74994V4.8783ZM15.255 4.74994H12.75V3.99994C12.75 3.80103 12.671 3.61026 12.5303 3.46961C12.3897 3.32896 12.1989 3.24994 12 3.24994C11.8011 3.24994 11.6103 3.32896 11.4697 3.46961C11.329 3.61026 11.25 3.80103 11.25 3.99994V4.74994H8.755V6.75494C8.755 6.88755 8.80768 7.01472 8.90145 7.10849C8.99522 7.20226 9.1224 7.25494 9.255 7.25494H14.755C14.8876 7.25494 15.0148 7.20226 15.1086 7.10849C15.2023 7.01472 15.255 6.88755 15.255 6.75494V4.74994Z" fill="#282C2F"/>
                </svg>
              </div>
              <p class="pc-side-lbl">New order</p>
            </button>

          </div><!-- /DS_Side-panel — END LOCKED REGION -->
      </div><!-- /pc-right -->
    </div>

    <!-- Create Order modal is opened via NgbModal in openCreateOrder() -->
  `,
  styles: `
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; overflow: hidden; }

    /* ── Shell: flex-row, nav on left spans full height ───────────────────── */
    .pc-shell {
      display: flex; flex-direction: row; flex: 1; overflow: hidden;
      background: transparent; padding: 8px; gap: 0;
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

    /* Right side: shrink-0, flex, gap-16, h-32, items-center */
    .pc-banner-right {
      display: flex; align-items: center; flex-shrink: 0; gap: 16px; height: 32px;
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
      display: flex; flex-direction: column; gap: 2px; padding: 8px;
      background: transparent; overflow-y: auto;
      border-radius: 8px;
    }
    .pc-menu-group { display: flex; flex-direction: column; gap: 2px; align-items: center; }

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
      height: 20px; width: 100%;
      display: flex; align-items: center; padding: 0 2px;
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 12px; color: #64676a; white-space: nowrap; overflow: hidden;
      text-overflow: ellipsis; margin: 2px 0;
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
    /* When Care Actions or Journal view is embedded: remove padding/bg so it fills flush */
    .pc-module-card-flush { padding: 0 !important; gap: 0 !important; background: transparent !important; border-color: transparent !important; box-shadow: none !important; }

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

    /* ── Dashboard ─────────────────────────────────────────────────────── */
    .pc-dashboard {
      flex: 1; min-height: 0; overflow-y: auto;
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 12px; padding: 16px;
      align-items: start;
    }
    .pc-db-col { display: flex; flex-direction: column; gap: 12px; }
    .pc-db-card {
      background: #fff; border: 8px solid #fff; border-radius: 16px;
      padding: 16px;
      box-shadow: 0 3px 3px rgba(48,52,55,0.05);
    }
    .pc-db-card-title {
      font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 500;
      color: #282c2f; margin-bottom: 8px;
    }
    .pc-db-card-title-row {
      display: flex; align-items: center; gap: 8px; margin-bottom: 10px;
    }
    .pc-db-card-title-row .pc-db-card-title { margin-bottom: 0; flex: 1; }
    .pc-db-card-footer {
      font-family: 'Inter', sans-serif; font-size: 11px; color: #64676a;
      margin-top: 10px;
    }

    /* Risks */
    .pc-db-risk-item {
      display: flex; align-items: flex-start; gap: 16px;
      padding: 12px 16px; border-radius: 8px; margin-bottom: 0;
    }
    .pc-db-risk-item--critical { background: #ffced3; }
    .pc-db-risk-left { display: flex; flex-direction: column; gap: 8px; flex: 1; }
    .pc-db-risk-title-row { display: flex; align-items: center; gap: 8px; }
    .pc-db-risk-icon { display: flex; flex-shrink: 0; }
    .pc-db-risk-label { font-size: 14px; font-weight: 500; color: #282c2f; white-space: nowrap; }
    .pc-db-risk-sub { font-size: 14px; font-weight: 400; color: #282c2f; }
    .pc-db-risk-date { font-size: 12px; color: #64676a; white-space: nowrap; flex-shrink: 0; text-align: right; }
    .pc-db-risk-detail { font-size: 12px; color: #64676a; padding-left: 8px; }

    /* Medication */
    .pc-db-med-subtitle { font-size: 12px; font-weight: 500; color: #64676a; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid #edeeee; }
    .pc-db-med-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .pc-db-med-table tr { border-bottom: 1px solid #f4f4f5; }
    .pc-db-med-table td { padding: 4px 2px; color: #282c2f; }
    .pc-db-med-route { color: #64676a; width: 32px; }
    .pc-db-med-name { flex: 1; }
    .pc-db-med-dose { text-align: right; white-space: nowrap; color: #64676a; }

    /* Triage */
    .pc-db-triage-row { display: flex; align-items: flex-start; gap: 8px; }
    .pc-db-triage-badge {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 4px;
      background: #4caf50; color: #fff; font-size: 12px; font-weight: 700; flex-shrink: 0;
    }
    .pc-db-triage-text { flex: 1; font-size: 12px; color: #282c2f; line-height: 1.4; }
    .pc-db-triage-date { font-size: 11px; color: #64676a; white-space: nowrap; flex-shrink: 0; }

    /* Journal View */
    .pc-db-toggle-label { font-size: 12px; color: #64676a; }
    .pc-db-toggle {
      width: 32px; height: 18px; border-radius: 9px; flex-shrink: 0;
      background: #ccc; position: relative; cursor: default;
    }
    .pc-db-toggle--on { background: #1861f2; }
    .pc-db-toggle::after {
      content: ''; position: absolute; top: 2px; right: 2px;
      width: 14px; height: 14px; border-radius: 50%; background: #fff;
    }
    .pc-db-toggle:not(.pc-db-toggle--on)::after { left: 2px; right: auto; }
    .pc-db-jv-section-label { font-size: 13px; font-weight: 600; color: #282c2f; margin: 8px 0 4px; }
    .pc-db-jv-row { display: flex; align-items: baseline; gap: 8px; padding: 3px 0; border-bottom: 1px solid #f4f4f5; font-size: 12px; }
    .pc-db-jv-row--own { background: #f0f4fe; border-radius: 3px; padding: 4px 4px; border-bottom: none; margin-bottom: 2px; }
    .pc-db-jv-date { white-space: nowrap; color: #64676a; flex-shrink: 0; }
    .pc-db-jv-type { font-weight: 600; color: #282c2f; flex-shrink: 0; width: 28px; }
    .pc-db-jv-desc { flex: 1; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Observations */
    .pc-db-obs-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
    .pc-db-obs-table tr { border-bottom: 1px solid #f4f4f5; }
    .pc-db-obs-table td { padding: 2px 2px; color: #282c2f; white-space: nowrap; overflow: hidden; }
    .pc-db-obs-dot { color: #1861f2; font-size: 8px; width: 12px; text-align: center; padding: 0; flex-shrink: 0; }
    .pc-db-obs-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pc-db-obs-val { text-align: right; white-space: nowrap; color: #282c2f; }
    .pc-db-obs-date { text-align: right; white-space: nowrap; color: #64676a; padding-left: 4px; }
    .pc-db-obs-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Diagnoses */
    .pc-db-diag-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .pc-db-diag-table thead tr { background: #f5f6f7; }
    .pc-db-diag-table thead th { font-size: 12px; font-weight: 500; color: #282c2f; padding: 5px 6px; border-bottom: 1px solid #e0e0e1; }
    .pc-db-diag-table thead th:last-child { text-align: right; }
    .pc-db-diag-table tbody tr { border-bottom: 1px solid #f4f4f5; }
    .pc-db-diag-table tbody td { padding: 4px 6px; color: #282c2f; vertical-align: middle; white-space: nowrap; overflow: hidden; max-width: 0; }
    .pc-db-diag-table { table-layout: fixed; }
    .pc-db-diag-table col.col-code { width: 38px; }
    .pc-db-diag-table col.col-name { width: auto; }
    .pc-db-diag-table col.col-date { width: 72px; }
    .pc-db-diag-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pc-db-diag-date { text-align: right; white-space: nowrap; color: #64676a; }

    /* Images and Documents */
    .pc-db-count-badge {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 18px; height: 18px; border-radius: 9px;
      background: #edeeee; font-size: 11px; font-weight: 600; color: #64676a; padding: 0 5px;
    }

    /* Orders */
    .pc-db-orders-row { display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #282c2f; padding: 4px 0; border-bottom: 1px solid #f4f4f5; }
    .pc-db-orders-count { font-weight: 600; }

    /* Discharge summary */
    .pc-db-discharge-item { font-size: 13px; color: #282c2f; padding: 6px 10px; border: 1px solid #e0e0e1; border-radius: 4px; margin-bottom: 6px; cursor: default; }
    .pc-db-discharge-item:last-child { margin-bottom: 0; }

    /* DS_Side-panel (Component 2): px-6, py-16, gap-12, rounded-8, white bg, soft shadow
       Width: 68px label + 6+6px padding = 80px */
    .pc-side-panel {
      flex-shrink: 0; width: 80px;
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      background: #fff; border-radius: 8px;
      box-shadow: 0 3px 6px rgba(48,52,55,.05);
      padding: 16px 6px;
    }

    /* Each side item: flex-col, items-center (div for static, button for interactive) */
    .pc-side-item {
      display: flex; flex-direction: column; align-items: center;
      background: none; border: none; padding: 0; cursor: default;
    }
    button.pc-side-item { cursor: pointer; }
    button.pc-side-item:hover .pc-icon-btn-32 { background: #edeeee; }

    /* Open Sans Regular 12px #282c2f, centered, w-68px */
    .pc-side-lbl {
      font-family: 'Open Sans', sans-serif; font-size: 12px; font-weight: 400;
      line-height: 16px; color: #282c2f; text-align: center;
      width: 68px; margin: 0;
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

  get patientNameLine(): string {
    const d = this.detail;
    const base = `${this.patient.firstName} ${this.patient.lastName} ${this.patient.personalNumber}`;
    const extra = d.weight !== undefined
      ? ` (${d.age} Jahre, ${d.sex}, ${d.weight}kg, ${d.height}cm, BG: ${d.bloodGroup})`
      : ` (${d.age} Jahre, ${d.sex})`;
    return base + extra;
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

