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
import { NgIf, NgFor, NgClass, LowerCasePipe } from '@angular/common';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SpineToastService } from '@spine/web-theme';
import type { Patient } from '../recent-patients/recent-patients';
import { CareActions } from '../care-actions/care-actions';
import { CreateOrderModal } from '../create-order-modal/create-order-modal';
import type { CreatedOrder } from '../create-order-modal/create-order-modal';
import { OrdersService } from '../orders.service';
import type { OrderRow, TaskRow } from '../orders.service';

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
  imports: [NgIf, NgFor, NgClass, LowerCasePipe, NgbAccordionModule, CareActions],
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
          <div class="pc-module-card"
               [class.pc-module-card-flush]="activeModule() === 'Care Actions' || activeModule() === 'Journal view'"
               [class.pc-module-card-transparent]="activeModule() === 'Journal view'">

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

              <!-- Tab bar: Patient dashboard tab + settings gear (Figma 193:37558) -->
              <div class="pc-db-tabrow">
                <div class="pc-db-tabs">
                  <div class="pc-db-tab pc-db-tab--active">
                    <div class="pc-db-tab-inner">Patient dashboard</div>
                    <div class="pc-db-tab-indicator"></div>
                  </div>
                  <div class="pc-db-tab-filler"><div class="pc-db-tab-indicator"></div></div>
                </div>
                <button class="pc-icon-btn-32" type="button" aria-label="Settings">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M9.91658 15.118C10.5333 15.53 11.2583 15.75 12 15.75C12.9945 15.75 13.9484 15.3549 14.6516 14.6516C15.3549 13.9484 15.75 12.9945 15.75 12C15.75 11.2583 15.53 10.5333 15.118 9.91659C14.7059 9.29991 14.1203 8.81926 13.435 8.53543C12.7498 8.2516 11.9958 8.17734 11.2684 8.32203C10.541 8.46673 9.87277 8.82388 9.34832 9.34833C8.82387 9.87278 8.46672 10.541 8.32203 11.2684C8.17733 11.9958 8.25159 12.7498 8.53542 13.435C8.81925 14.1203 9.2999 14.7059 9.91658 15.118ZM10.7499 10.1292C11.1199 9.88194 11.555 9.74998 12 9.74998C12.5963 9.7513 13.1678 9.98878 13.5895 10.4104C14.0112 10.8321 14.2487 11.4036 14.25 12C14.25 12.445 14.118 12.88 13.8708 13.25C13.6235 13.62 13.2721 13.9084 12.861 14.0787C12.4499 14.249 11.9975 14.2936 11.561 14.2067C11.1246 14.1199 10.7236 13.9056 10.409 13.591C10.0943 13.2763 9.88002 12.8754 9.7932 12.4389C9.70639 12.0025 9.75095 11.5501 9.92124 11.1389C10.0915 10.7278 10.3799 10.3764 10.7499 10.1292Z" fill="#282C2F"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M10.4902 21.4746C10.931 21.739 11.4359 21.8775 11.95 21.875C12.4646 21.8828 12.9715 21.7488 13.4151 21.4878C13.8587 21.2267 14.2219 20.8487 14.465 20.395C14.6151 20.1131 14.86 19.8933 15.1564 19.7744C15.4528 19.6554 15.7817 19.645 16.085 19.745C16.5765 19.8993 17.1009 19.9162 17.6014 19.794C18.1019 19.6718 18.5594 19.415 18.9244 19.0515C19.2895 18.688 19.5482 18.2315 19.6726 17.7316C19.7969 17.2316 19.7822 16.7072 19.63 16.215C19.5275 15.9127 19.535 15.584 19.6512 15.2867C19.7673 14.9894 19.9847 14.7427 20.265 14.59C20.7176 14.3479 21.0961 13.9875 21.3599 13.5472C21.6238 13.1069 21.7631 12.6033 21.7631 12.09C21.7631 11.5767 21.6238 11.073 21.3599 10.6327C21.0961 10.1924 20.7176 9.83203 20.265 9.58998C19.9831 9.43986 19.7633 9.19499 19.6444 8.89859C19.5254 8.60219 19.515 8.27331 19.615 7.96998C19.7693 7.47844 19.7862 6.95406 19.664 6.45358C19.5418 5.95311 19.285 5.49558 18.9215 5.13052C18.558 4.76545 18.1015 4.50674 17.6016 4.38239C17.1016 4.25803 16.5772 4.27276 16.085 4.42498C15.7845 4.52698 15.4578 4.52028 15.1617 4.40607C14.8657 4.29185 14.6191 4.07736 14.465 3.79998C14.2453 3.34819 13.9047 2.96607 13.4811 2.69601C13.0574 2.42595 12.5673 2.27849 12.065 2.26998C11.5321 2.2525 11.0049 2.38352 10.5422 2.64841C10.0796 2.9133 9.69967 3.30162 9.44498 3.76998C9.29485 4.05186 9.04999 4.27166 8.75359 4.39059C8.45719 4.50951 8.12831 4.51992 7.82498 4.41998C7.33344 4.26567 6.80906 4.24872 6.30858 4.37096C5.80811 4.49319 5.35058 4.74996 4.98552 5.11348C4.62045 5.477 4.36174 5.93343 4.23739 6.43339C4.11303 6.93335 4.12776 7.45779 4.27998 7.94998C4.38247 8.25225 4.37497 8.58099 4.25881 8.87827C4.14264 9.17556 3.92526 9.42229 3.64498 9.57498C3.19234 9.81703 2.8139 10.1774 2.55006 10.6177C2.28621 11.058 2.14685 11.5617 2.14685 12.075C2.14685 12.5883 2.28621 13.0919 2.55006 13.5322C2.8139 13.9725 3.19234 14.3329 3.64498 14.575C3.92686 14.7251 4.14666 14.97 4.26559 15.2664C4.38451 15.5628 4.39492 15.8917 4.29498 16.195C4.14067 16.6865 4.12372 17.2109 4.24596 17.7114C4.36819 18.2119 4.62496 18.6694 4.98848 19.0344C5.352 19.3995 5.80843 19.6582 6.30839 19.7826C6.80835 19.9069 7.33279 19.8922 7.82498 19.74C8.12725 19.6375 8.45599 19.645 8.75327 19.7612C9.05055 19.8773 9.29729 20.0947 9.44998 20.375C9.68962 20.8298 10.0494 21.2101 10.4902 21.4746ZM9.72343 18.5526C9.28293 18.2883 8.77869 18.1491 8.26498 18.15C7.96546 18.1606 7.66905 18.2145 7.38498 18.31C7.15341 18.382 6.90652 18.389 6.67122 18.3304C6.43592 18.2717 6.22122 18.1496 6.05052 17.9774C5.87982 17.8051 5.75967 17.5893 5.70315 17.3535C5.64662 17.1177 5.65591 16.8709 5.72998 16.64C5.93083 16.0065 5.90438 15.3228 5.65521 14.7067C5.40604 14.0906 4.94974 13.5807 4.36498 13.265C4.14405 13.1538 3.95834 12.9834 3.82859 12.7728C3.69883 12.5623 3.63012 12.3198 3.63012 12.0725C3.63012 11.8251 3.69883 11.5827 3.82859 11.3721C3.95834 11.1615 4.14405 10.9912 4.36498 10.88C4.9488 10.5624 5.40327 10.0507 5.64979 9.43354C5.89631 8.81634 5.91937 8.13239 5.71498 7.49998C5.64056 7.26781 5.63164 7.01961 5.6892 6.78269C5.74676 6.54578 5.86857 6.32934 6.04123 6.1572C6.21388 5.98506 6.43069 5.8639 6.66777 5.80705C6.90486 5.7502 7.15303 5.75986 7.38498 5.83498C8.01842 6.03682 8.70251 6.01087 9.31883 5.7616C9.93516 5.51232 10.445 5.05543 10.76 4.46998C10.8814 4.24215 11.0644 4.05296 11.288 3.92391C11.5116 3.79487 11.7669 3.73114 12.025 3.73998C12.2541 3.73952 12.4786 3.80412 12.6725 3.92627C12.8663 4.04842 13.0215 4.22309 13.12 4.42998L13.145 4.47998C13.4626 5.0638 13.9742 5.51827 14.5914 5.76479C15.2086 6.01131 15.8926 6.03437 16.525 5.82998C16.7565 5.75799 17.0034 5.75094 17.2387 5.80958C17.474 5.86823 17.6887 5.99033 17.8594 6.16257C18.0301 6.33482 18.1503 6.55061 18.2068 6.78643C18.2633 7.02226 18.2541 7.26907 18.18 7.49998C17.981 8.12863 18.0057 8.80679 18.2499 9.41928C18.4942 10.0318 18.943 10.5408 19.52 10.86C19.7409 10.9712 19.9266 11.1415 20.0564 11.3521C20.1861 11.5627 20.2548 11.8051 20.2548 12.0525C20.2548 12.2998 20.1861 12.5423 20.0564 12.7528C19.9266 12.9634 19.7409 13.1338 19.52 13.245C18.9362 13.5626 18.4817 14.0742 18.2352 14.6914C17.9887 15.3086 17.9656 15.9926 18.17 16.625C18.242 16.8566 18.249 17.1034 18.1904 17.3387C18.1317 17.574 18.0096 17.7887 17.8374 17.9594C17.6651 18.1301 17.4493 18.2503 17.2135 18.3068C16.9777 18.3633 16.7309 18.3541 16.5 18.28C15.8693 18.086 15.1909 18.1165 14.5802 18.3663C13.9694 18.6161 13.464 19.0697 13.15 19.65C13.0388 19.8709 12.8684 20.0566 12.6578 20.1864C12.4473 20.3161 12.2048 20.3848 11.9575 20.3848C11.7101 20.3848 11.4677 20.3161 11.2571 20.1864C11.0465 20.0566 10.8762 19.8709 10.765 19.65C10.524 19.1963 10.1639 18.8169 9.72343 18.5526Z" fill="#282C2F"/>
                  </svg>
                </button>
              </div>

              <!-- Widget grid -->
              <div class="pc-db-grid">

              <!-- Col 1: Risks · Medication · Triage -->
              <div class="pc-db-col">

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Risks</div>
                  <div class="pc-db-risk-item pc-db-risk-item--critical">
                    <div class="pc-db-risk-left">
                      <div class="pc-db-risk-title-row">
                        <span class="pc-db-risk-icon">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99526 1.25C10.4347 1.25004 10.8662 1.36752 11.2453 1.58984C11.6242 1.81212 11.937 2.13127 12.1515 2.51465L19.6769 15.9814C19.8869 16.3575 19.995 16.7822 19.9904 17.2129C19.9857 17.6436 19.8685 18.066 19.6505 18.4375C19.4325 18.8089 19.1209 19.117 18.7472 19.3311C18.3735 19.545 17.9503 19.6572 17.5197 19.6572H2.46987C2.03935 19.6569 1.61584 19.5442 1.24233 19.3301C0.868887 19.116 0.557827 18.8078 0.339986 18.4365C0.122211 18.0653 0.00484265 17.6433 0.000142498 17.2129C-0.00449141 16.7825 0.103974 16.3583 0.313619 15.9824L7.83803 2.51465C8.05257 2.13114 8.36621 1.81216 8.74526 1.58984C9.12433 1.36757 9.55583 1.25 9.99526 1.25ZM10.2443 15.0244C10.0018 14.9762 9.75003 15.0001 9.52163 15.0947C9.29323 15.1893 9.09843 15.3501 8.96108 15.5557C8.82373 15.7612 8.75014 16.0028 8.75014 16.25C8.75014 16.5815 8.88193 16.8994 9.11635 17.1338C9.35077 17.3682 9.66862 17.5 10.0001 17.5C10.2474 17.5 10.4889 17.4264 10.6945 17.2891C10.9 17.1517 11.0608 16.9569 11.1554 16.7285C11.25 16.5001 11.274 16.2483 11.2257 16.0059C11.1775 15.7635 11.0587 15.5409 10.8839 15.3662C10.7092 15.1915 10.4866 15.0727 10.2443 15.0244ZM10.0001 7.5C9.66862 7.5 9.35077 7.63179 9.11635 7.86621C8.88193 8.10063 8.75014 8.41848 8.75014 8.75V12.5C8.75014 12.8315 8.88193 13.1494 9.11635 13.3838C9.35077 13.6182 9.66862 13.75 10.0001 13.75C10.3317 13.75 10.6495 13.6182 10.8839 13.3838C11.1184 13.1494 11.2501 12.8315 11.2501 12.5V8.75C11.2501 8.41848 11.1184 8.10063 10.8839 7.86621C10.6495 7.63179 10.3317 7.5 10.0001 7.5Z" fill="#F9423A"/><path d="M8.75024 16.25C8.75024 16.0028 8.82356 15.7611 8.96091 15.5555C9.09826 15.35 9.29348 15.1898 9.52189 15.0952C9.7503 15.0005 10.0016 14.9758 10.2441 15.024C10.4866 15.0722 10.7093 15.1913 10.8841 15.3661C11.0589 15.5409 11.178 15.7637 11.2262 16.0061C11.2745 16.2486 11.2497 16.4999 11.1551 16.7284C11.0605 16.9568 10.9003 17.152 10.6947 17.2893C10.4891 17.4267 10.2475 17.5 10.0002 17.5C9.66872 17.5 9.35078 17.3683 9.11636 17.1339C8.88194 16.8995 8.75024 16.5815 8.75024 16.25ZM8.75024 12.5V8.75C8.75024 8.41848 8.88194 8.10054 9.11636 7.86612C9.35078 7.6317 9.66872 7.5 10.0002 7.5C10.3318 7.5 10.6497 7.6317 10.8841 7.86612C11.1185 8.10054 11.2502 8.41848 11.2502 8.75V12.5C11.2502 12.8315 11.1185 13.1495 10.8841 13.3839C10.6497 13.6183 10.3318 13.75 10.0002 13.75C9.66872 13.75 9.35078 13.6183 9.11636 13.3839C8.88194 13.1495 8.75024 12.8315 8.75024 12.5Z" fill="white"/></svg>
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
                  <table class="pc-db-med-table">
                    <tr class="pc-db-med-row-header"><td colspan="3" class="pc-db-med-header-cell">Regular</td></tr>
                    <tr class="pc-db-med-row"><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Amlodipine</td><td class="pc-db-med-dose">5 mg 1×1</td></tr>
                    <tr class="pc-db-med-row"><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Atorvastatin</td><td class="pc-db-med-dose">20 mg 1×1</td></tr>
                    <tr class="pc-db-med-row"><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Empagliflozin</td><td class="pc-db-med-dose">10 mg 1×1</td></tr>
                    <tr class="pc-db-med-row"><td class="pc-db-med-route">Oral</td><td class="pc-db-med-name">Metformin</td><td class="pc-db-med-dose">500 mg 2×1</td></tr>
                  </table>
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
                    <span class="pc-db-jv-desc">Mild URTI. Sore throat. No cough or SOB. Self-resolving.</span>
                  </div>
                  <div class="pc-db-jv-section-label">Latest entries</div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">01.09.2024</span><span class="pc-db-jv-type">MED</span><span class="pc-db-jv-desc">Treatment Adjustment – Metformin dose increased to 1000mg</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">22.01.2024</span><span class="pc-db-jv-type">TRI</span><span class="pc-db-jv-desc">Mild URTI. Sore throat. No cough or SOB. Self-resolving.</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">21.06.2024</span><span class="pc-db-jv-type">MED</span><span class="pc-db-jv-desc">Follow-Up – Improved BP control, continue current therapy</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">05.03.2023</span><span class="pc-db-jv-type">DIA</span><span class="pc-db-jv-desc">Medication Initiation – Ramipril 5mg started for hypertension</span></div>
                  <div class="pc-db-jv-row"><span class="pc-db-jv-date">03.02.2023</span><span class="pc-db-jv-type">TRI</span><span class="pc-db-jv-desc">Initial Assessment – Diabetes Type 2, HbA1c 58 mmol/mol</span></div>
                </div>

                <div class="pc-db-card pc-db-card--pad20">
                  <div class="pc-db-card-title-row">
                    <span class="pc-db-card-title">Observations</span>
                    <button class="pc-icon-btn-32" type="button" aria-label="Observations detail"></button>
                  </div>
                  <div class="pc-obs-body">
                    <div class="pc-obs-labels">
                      <p>Systolic</p>
                      <p>Diastolic</p>
                      <p>Pulse rate</p>
                      <p>Height</p>
                      <p>Weight</p>
                      <p>BMI</p>
                      <p>Waist circumference</p>
                      <p>Tobacco smoking summa...</p>
                    </div>
                    <div class="pc-obs-arrows">
                      <span class="pc-obs-arr pc-obs-arr--up"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 0H3C1.34315 0 0 1.34315 0 3V9C0 10.6569 1.34315 12 3 12H9C10.6569 12 12 10.6569 12 9V3C12 1.34315 10.6569 0 9 0Z" fill="#86888B"/><path d="M8.12187 8.87054H4.37187C4.17296 8.87054 3.98219 8.79147 3.84154 8.65082C3.70089 8.51017 3.62187 8.31946 3.62187 8.12054C3.62187 7.92163 3.70089 7.73092 3.84154 7.59027C3.98219 7.44962 4.17296 7.37054 4.37187 7.37054H6.31062L3.34887 4.40863C3.27914 4.33898 3.22382 4.25651 3.18608 4.16547C3.14833 4.07442 3.12891 3.97619 3.12891 3.87762C3.12891 3.77906 3.14833 3.68156 3.18608 3.59052C3.22382 3.49947 3.27914 3.41701 3.34887 3.34735C3.41853 3.27762 3.50125 3.2225 3.59229 3.18475C3.68334 3.14701 3.78093 3.12762 3.8795 3.12762C3.97806 3.12762 4.07565 3.14701 4.1667 3.18475C4.25775 3.2225 4.34047 3.27762 4.41012 3.34735L7.37187 6.30927V4.37054C7.37187 4.17163 7.45089 3.98092 7.59154 3.84027C7.73219 3.69962 7.92296 3.62054 8.12187 3.62054C8.32078 3.62054 8.51155 3.69962 8.6522 3.84027C8.79285 3.98092 8.87187 4.17163 8.87187 4.37054V8.12054C8.87187 8.31946 8.79285 8.51017 8.6522 8.65082C8.51155 8.79147 8.32078 8.87054 8.12187 8.87054Z" fill="white"/></svg></span>
                      <span class="pc-obs-arr pc-obs-arr--hidden"><svg width="12" height="12" viewBox="0 0 12 12"></svg></span>
                      <span class="pc-obs-arr pc-obs-arr--hidden"><svg width="12" height="12" viewBox="0 0 12 12"></svg></span>
                      <span class="pc-obs-arr pc-obs-arr--hidden"><svg width="12" height="12" viewBox="0 0 12 12"></svg></span>
                      <span class="pc-obs-arr"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 0H3C1.34315 0 0 1.34315 0 3V9C0 10.6569 1.34315 12 3 12H9C10.6569 12 12 10.6569 12 9V3C12 1.34315 10.6569 0 9 0Z" fill="#86888B"/><path d="M8.12187 8.87054H4.37187C4.17296 8.87054 3.98219 8.79147 3.84154 8.65082C3.70089 8.51017 3.62187 8.31946 3.62187 8.12054C3.62187 7.92163 3.70089 7.73092 3.84154 7.59027C3.98219 7.44962 4.17296 7.37054 4.37187 7.37054H6.31062L3.34887 4.40863C3.27914 4.33898 3.22382 4.25651 3.18608 4.16547C3.14833 4.07442 3.12891 3.97619 3.12891 3.87762C3.12891 3.77906 3.14833 3.68156 3.18608 3.59052C3.22382 3.49947 3.27914 3.41701 3.34887 3.34735C3.41853 3.27762 3.50125 3.2225 3.59229 3.18475C3.68334 3.14701 3.78093 3.12762 3.8795 3.12762C3.97806 3.12762 4.07565 3.14701 4.1667 3.18475C4.25775 3.2225 4.34047 3.27762 4.41012 3.34735L7.37187 6.30927V4.37054C7.37187 4.17163 7.45089 3.98092 7.59154 3.84027C7.73219 3.69962 7.92296 3.62054 8.12187 3.62054C8.32078 3.62054 8.51155 3.69962 8.6522 3.84027C8.79285 3.98092 8.87187 4.17163 8.87187 4.37054V8.12054C8.87187 8.31946 8.79285 8.51017 8.6522 8.65082C8.51155 8.79147 8.32078 8.87054 8.12187 8.87054Z" fill="white"/></svg></span>
                      <span class="pc-obs-arr"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 0H3C1.34315 0 0 1.34315 0 3V9C0 10.6569 1.34315 12 3 12H9C10.6569 12 12 10.6569 12 9V3C12 1.34315 10.6569 0 9 0Z" fill="#86888B"/><path d="M8.12187 8.87054H4.37187C4.17296 8.87054 3.98219 8.79147 3.84154 8.65082C3.70089 8.51017 3.62187 8.31946 3.62187 8.12054C3.62187 7.92163 3.70089 7.73092 3.84154 7.59027C3.98219 7.44962 4.17296 7.37054 4.37187 7.37054H6.31062L3.34887 4.40863C3.27914 4.33898 3.22382 4.25651 3.18608 4.16547C3.14833 4.07442 3.12891 3.97619 3.12891 3.87762C3.12891 3.77906 3.14833 3.68156 3.18608 3.59052C3.22382 3.49947 3.27914 3.41701 3.34887 3.34735C3.41853 3.27762 3.50125 3.2225 3.59229 3.18475C3.68334 3.14701 3.78093 3.12762 3.8795 3.12762C3.97806 3.12762 4.07565 3.14701 4.1667 3.18475C4.25775 3.2225 4.34047 3.27762 4.41012 3.34735L7.37187 6.30927V4.37054C7.37187 4.17163 7.45089 3.98092 7.59154 3.84027C7.73219 3.69962 7.92296 3.62054 8.12187 3.62054C8.32078 3.62054 8.51155 3.69962 8.6522 3.84027C8.79285 3.98092 8.87187 4.17163 8.87187 4.37054V8.12054C8.87187 8.31946 8.79285 8.51017 8.6522 8.65082C8.51155 8.79147 8.32078 8.87054 8.12187 8.87054Z" fill="white"/></svg></span>
                      <span class="pc-obs-arr"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 0H3C1.34315 0 0 1.34315 0 3V9C0 10.6569 1.34315 12 3 12H9C10.6569 12 12 10.6569 12 9V3C12 1.34315 10.6569 0 9 0Z" fill="#86888B"/><path d="M8.12187 8.87054H4.37187C4.17296 8.87054 3.98219 8.79147 3.84154 8.65082C3.70089 8.51017 3.62187 8.31946 3.62187 8.12054C3.62187 7.92163 3.70089 7.73092 3.84154 7.59027C3.98219 7.44962 4.17296 7.37054 4.37187 7.37054H6.31062L3.34887 4.40863C3.27914 4.33898 3.22382 4.25651 3.18608 4.16547C3.14833 4.07442 3.12891 3.97619 3.12891 3.87762C3.12891 3.77906 3.14833 3.68156 3.18608 3.59052C3.22382 3.49947 3.27914 3.41701 3.34887 3.34735C3.41853 3.27762 3.50125 3.2225 3.59229 3.18475C3.68334 3.14701 3.78093 3.12762 3.8795 3.12762C3.97806 3.12762 4.07565 3.14701 4.1667 3.18475C4.25775 3.2225 4.34047 3.27762 4.41012 3.34735L7.37187 6.30927V4.37054C7.37187 4.17163 7.45089 3.98092 7.59154 3.84027C7.73219 3.69962 7.92296 3.62054 8.12187 3.62054C8.32078 3.62054 8.51155 3.69962 8.6522 3.84027C8.79285 3.98092 8.87187 4.17163 8.87187 4.37054V8.12054C8.87187 8.31946 8.79285 8.51017 8.6522 8.65082C8.51155 8.79147 8.32078 8.87054 8.12187 8.87054Z" fill="white"/></svg></span>
                      <span class="pc-obs-arr pc-obs-arr--hidden"><svg width="12" height="12" viewBox="0 0 12 12"></svg></span>
                    </div>
                    <div class="pc-obs-values">
                      <p>131 mm[Hg]</p>
                      <p>85 mm[Hg]</p>
                      <p>54 /min</p>
                      <p>163 cm</p>
                      <p>84 kg</p>
                      <p>31.2</p>
                      <p>84 cm</p>
                      <p>Significant passive smoki...</p>
                    </div>
                    <div class="pc-obs-dates">
                      <p>5.5.23</p>
                      <p>5.5.23</p>
                      <p>5.5.23</p>
                      <p>23.4.23</p>
                      <p>26.4.23</p>
                      <p>23.4.23</p>
                      <p>19.4.23</p>
                      <p>2.5.23</p>
                    </div>
                  </div>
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
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20.4697 12.4697C20.6104 12.3291 20.8011 12.25 21 12.25C21.1989 12.25 21.3897 12.3291 21.5304 12.4697C21.671 12.6104 21.75 12.8011 21.75 13V18C21.7561 18.4942 21.6632 18.9845 21.4769 19.4422C21.2906 19.8999 21.0146 20.3157 20.6651 20.6651C20.3157 21.0146 19.8999 21.2906 19.4422 21.4769C18.9845 21.6632 18.4942 21.7561 18 21.75H6.00003C5.5059 21.7561 5.01555 21.6632 4.55786 21.4769C4.10016 21.2906 3.68436 21.0146 3.33493 20.6651C2.9855 20.3157 2.7095 19.8999 2.52318 19.4422C2.33687 18.9845 2.24399 18.4942 2.25003 18V6.00003C2.24399 5.5059 2.33687 5.01555 2.52318 4.55786C2.7095 4.10016 2.9855 3.68436 3.33493 3.33493C3.68436 2.9855 4.10016 2.7095 4.55786 2.52318C5.01555 2.33687 5.5059 2.24399 6.00003 2.25003H11C11.1989 2.25003 11.3897 2.32905 11.5304 2.4697C11.671 2.61035 11.75 2.80112 11.75 3.00003C11.75 3.19894 11.671 3.38971 11.5304 3.53036C11.3897 3.67102 11.1989 3.75003 11 3.75003H6.00003C5.70269 3.74319 5.40704 3.79672 5.13097 3.90737C4.8549 4.01802 4.60413 4.18351 4.39382 4.39382C4.18351 4.60413 4.01802 4.8549 3.90737 5.13097C3.79672 5.40704 3.74319 5.70269 3.75003 6.00003V18C3.74319 18.2974 3.79672 18.593 3.90737 18.8691C4.01802 19.1452 4.18351 19.3959 4.39382 19.6062C4.60413 19.8166 4.8549 19.982 5.13097 20.0927C5.40704 20.2033 5.70269 20.2569 6.00003 20.25H18C18.2974 20.2569 18.593 20.2033 18.8691 20.0927C19.1452 19.982 19.3959 19.8166 19.6062 19.6062C19.8166 19.3959 19.982 19.1452 20.0927 18.8691C20.2033 18.593 20.2569 18.2974 20.25 18V13C20.25 12.8011 20.3291 12.6104 20.4697 12.4697Z" fill="#64676A"/><path d="M15.0001 2.25003H21.0001C21.199 2.25003 21.3898 2.32905 21.5304 2.4697C21.6711 2.61035 21.7501 2.80112 21.7501 3.00003V9.00003C21.7501 9.19894 21.6711 9.38971 21.5304 9.53036C21.3898 9.67101 21.199 9.75003 21.0001 9.75003C20.8012 9.75003 20.6104 9.67101 20.4698 9.53036C20.3291 9.38971 20.2501 9.19894 20.2501 9.00003V4.81003L10.5301 14.53C10.3895 14.6705 10.1988 14.7494 10.0001 14.7494C9.80134 14.7494 9.61071 14.6705 9.47009 14.53C9.39994 14.4607 9.34425 14.3782 9.30624 14.2872C9.26823 14.1962 9.24866 14.0986 9.24866 14C9.24866 13.9014 9.26823 13.8038 9.30624 13.7128C9.34425 13.6219 9.39994 13.5393 9.47009 13.47L19.1901 3.75003H15.0001C14.8012 3.75003 14.6104 3.67101 14.4698 3.53036C14.3291 3.38971 14.2501 3.19894 14.2501 3.00003C14.2501 2.80112 14.3291 2.61035 14.4698 2.4697C14.6104 2.32905 14.8012 2.25003 15.0001 2.25003Z" fill="#64676A"/></svg>
                  </div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title-row">
                    <span class="pc-db-card-title">Orders</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20.4697 12.4697C20.6104 12.3291 20.8011 12.25 21 12.25C21.1989 12.25 21.3897 12.3291 21.5304 12.4697C21.671 12.6104 21.75 12.8011 21.75 13V18C21.7561 18.4942 21.6632 18.9845 21.4769 19.4422C21.2906 19.8999 21.0146 20.3157 20.6651 20.6651C20.3157 21.0146 19.8999 21.2906 19.4422 21.4769C18.9845 21.6632 18.4942 21.7561 18 21.75H6.00003C5.5059 21.7561 5.01555 21.6632 4.55786 21.4769C4.10016 21.2906 3.68436 21.0146 3.33493 20.6651C2.9855 20.3157 2.7095 19.8999 2.52318 19.4422C2.33687 18.9845 2.24399 18.4942 2.25003 18V6.00003C2.24399 5.5059 2.33687 5.01555 2.52318 4.55786C2.7095 4.10016 2.9855 3.68436 3.33493 3.33493C3.68436 2.9855 4.10016 2.7095 4.55786 2.52318C5.01555 2.33687 5.5059 2.24399 6.00003 2.25003H11C11.1989 2.25003 11.3897 2.32905 11.5304 2.4697C11.671 2.61035 11.75 2.80112 11.75 3.00003C11.75 3.19894 11.671 3.38971 11.5304 3.53036C11.3897 3.67102 11.1989 3.75003 11 3.75003H6.00003C5.70269 3.74319 5.40704 3.79672 5.13097 3.90737C4.8549 4.01802 4.60413 4.18351 4.39382 4.39382C4.18351 4.60413 4.01802 4.8549 3.90737 5.13097C3.79672 5.40704 3.74319 5.70269 3.75003 6.00003V18C3.74319 18.2974 3.79672 18.593 3.90737 18.8691C4.01802 19.1452 4.18351 19.3959 4.39382 19.6062C4.60413 19.8166 4.8549 19.982 5.13097 20.0927C5.40704 20.2033 5.70269 20.2569 6.00003 20.25H18C18.2974 20.2569 18.593 20.2033 18.8691 20.0927C19.1452 19.982 19.3959 19.8166 19.6062 19.6062C19.8166 19.3959 19.982 19.1452 20.0927 18.8691C20.2033 18.593 20.2569 18.2974 20.25 18V13C20.25 12.8011 20.3291 12.6104 20.4697 12.4697Z" fill="#64676A"/><path d="M15.0001 2.25003H21.0001C21.199 2.25003 21.3898 2.32905 21.5304 2.4697C21.6711 2.61035 21.7501 2.80112 21.7501 3.00003V9.00003C21.7501 9.19894 21.6711 9.38971 21.5304 9.53036C21.3898 9.67101 21.199 9.75003 21.0001 9.75003C20.8012 9.75003 20.6104 9.67101 20.4698 9.53036C20.3291 9.38971 20.2501 9.19894 20.2501 9.00003V4.81003L10.5301 14.53C10.3895 14.6705 10.1988 14.7494 10.0001 14.7494C9.80134 14.7494 9.61071 14.6705 9.47009 14.53C9.39994 14.4607 9.34425 14.3782 9.30624 14.2872C9.26823 14.1962 9.24866 14.0986 9.24866 14C9.24866 13.9014 9.26823 13.8038 9.30624 13.7128C9.34425 13.6219 9.39994 13.5393 9.47009 13.47L19.1901 3.75003H15.0001C14.8012 3.75003 14.6104 3.67101 14.4698 3.53036C14.3291 3.38971 14.2501 3.19894 14.2501 3.00003C14.2501 2.80112 14.3291 2.61035 14.4698 2.4697C14.6104 2.32905 14.8012 2.25003 15.0001 2.25003Z" fill="#64676A"/></svg>
                  </div>
                  <!-- Tab toggle -->
                  <div class="pco-tabs">
                    <button class="pco-tab" [class.pco-tab--active]="pcoActiveTab() === 'orders'" (click)="pcoActiveTab.set('orders')">Orders</button>
                    <button class="pco-tab" [class.pco-tab--active]="pcoActiveTab() === 'tasks'"  (click)="pcoActiveTab.set('tasks')">Tasks</button>
                  </div>
                  <!-- Orders accordion -->
                  <div *ngIf="pcoActiveTab() === 'orders'" ngbAccordion class="pco-accordion">
                    <ng-container *ngFor="let sec of patientOrderSections; trackBy: trackByLabel">
                    <div ngbAccordionItem [destroyOnHide]="false">
                      <h2 ngbAccordionHeader>
                        <button ngbAccordionButton class="pco-acc-btn">
                          <span class="pco-btn-chevron"><svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                          <span class="pco-btn-label">{{ sec.label }}</span>
                          <span class="pco-badge" [class.pco-badge--blue]="sec.items.length > 0">{{ sec.items.length }}</span>
                        </button>
                      </h2>
                      <div ngbAccordionCollapse>
                        <div ngbAccordionBody>
                          <ng-template>
                            <div *ngFor="let order of sec.items" class="pco-order-row">
                              <div class="pco-order-headline">
                                <span *ngIf="order.severity === 'critical'" class="pco-urgency-icon" title="Critical">!</span>
                                <span class="pco-order-name">{{ order.orderName }}</span>
                              </div>
                              <div class="pco-order-meta">{{ order.orderType }}&nbsp;&bull;&nbsp;{{ order.deadline }}</div>
                            </div>
                            <div *ngIf="sec.items.length === 0" class="pco-empty-row">No {{ sec.label | lowercase }} orders</div>
                          </ng-template>
                        </div>
                      </div>
                    </div>
                    </ng-container>
                  </div>
                  <!-- Tasks accordion -->
                  <div *ngIf="pcoActiveTab() === 'tasks'" ngbAccordion class="pco-accordion">
                    <ng-container *ngFor="let sec of patientTaskSections; trackBy: trackByLabel">
                    <div ngbAccordionItem [destroyOnHide]="false">
                      <h2 ngbAccordionHeader>
                        <button ngbAccordionButton class="pco-acc-btn">
                          <span class="pco-btn-chevron"><svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                          <span class="pco-btn-label">{{ sec.label }}</span>
                          <span class="pco-badge" [class.pco-badge--blue]="sec.items.length > 0">{{ sec.items.length }}</span>
                        </button>
                      </h2>
                      <div ngbAccordionCollapse>
                        <div ngbAccordionBody>
                          <ng-template>
                            <div *ngFor="let task of sec.items" class="pco-order-row">
                              <div class="pco-order-headline">
                                <span *ngIf="task.severity === 'critical'" class="pco-urgency-icon" title="Critical">!</span>
                                <span class="pco-order-name">{{ task.task }}</span>
                              </div>
                              <div class="pco-order-meta">{{ task.execution }}&nbsp;&bull;&nbsp;{{ task.sourceLabel }}</div>
                            </div>
                            <div *ngIf="sec.items.length === 0" class="pco-empty-row">No {{ sec.label | lowercase }} tasks</div>
                          </ng-template>
                        </div>
                      </div>
                    </div>
                    </ng-container>
                  </div>
                </div>

                <div class="pc-db-card">
                  <div class="pc-db-card-title">Discharge summary</div>
                  <div class="pc-db-discharge-list">
                    <div class="pc-db-discharge-item">Discharge summary</div>
                    <div class="pc-db-discharge-item">Referral additional requests</div>
                    <div class="pc-db-discharge-item">Returned referrals</div>
                  </div>
                </div>

              </div><!-- /col 4 -->

              </div><!-- /pc-db-grid -->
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
    /* When Care Actions or Journal view is embedded: remove padding so content fills flush, but keep card visuals */
    .pc-module-card-flush { padding: 0 !important; gap: 0 !important; }
    /* Journal view: transparent wrapper — widgets sit directly on page background */
    .pc-module-card-transparent {
      background: transparent !important;
      border-color: transparent !important;
      box-shadow: none !important;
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

    /* ── Dashboard ─────────────────────────────────────────────────────── */
    .pc-dashboard {
      flex: 1; min-height: 0; overflow: hidden;
      display: flex; flex-direction: column; gap: 8px; padding: 0;
    }
    /* Tab bar row (Figma 193:37558) */
    .pc-db-tabrow { display: flex; align-items: flex-start; gap: 8px; flex-shrink: 0; }
    .pc-db-tabs { flex: 1; display: flex; gap: 2px; align-items: flex-start; }
    .pc-db-tab {
      display: flex; flex-direction: column; align-items: flex-start;
      padding-top: 2px; gap: 2px; border-radius: 4px; flex-shrink: 0; width: fit-content;
    }
    .pc-db-tab-filler { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; align-self: stretch; }
    .pc-db-tab-inner {
      font-family: 'Open Sans', sans-serif; font-size: 16px; font-weight: 400;
      line-height: 24px; padding: 0 12px; white-space: nowrap;
      color: #64676a; text-align: center;
    }
    .pc-db-tab--active .pc-db-tab-inner { color: #1861f2; }
    .pc-db-tab-indicator { height: 4px; width: 100%; border-radius: 4px; background: #ddddde; }
    .pc-db-tab--active .pc-db-tab-indicator { background: #1861f2; }
    .pc-db-tabrow-divider { height: 1px; background: #e4e5e6; flex-shrink: 0; margin: 0; }
    /* 4-column widget grid */
    .pc-db-grid {
      flex: 1; min-height: 0; overflow-y: auto;
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 8px; align-items: start;
    }
    .pc-db-col { display: flex; flex-direction: column; gap: 8px; }
    .pc-db-card {
      background: #fff; border: 8px solid #fff; border-radius: 16px;
      padding: 16px;
      box-shadow: 0 3px 3px rgba(48,52,55,0.05);
    }
    .pc-db-card-title {
      font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 500;
      line-height: 28px; color: #282c2f; margin: 0 0 8px;
    }
    .pc-db-card-title-row {
      display: flex; align-items: center; gap: 8px; margin-bottom: 8px;
    }
    .pc-db-card-title-row .pc-db-card-title { margin-bottom: 0; flex: 1; }
    .pc-db-card-footer {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      line-height: 20px; color: #64676a; margin-top: 0;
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
    .pc-db-med-table { width: 100%; border-collapse: collapse; }
    /* "Regular" header row — bg #f6f6f7, Inter Medium 500 14px */
    .pc-db-med-row-header { background: #f6f6f7; }
    .pc-db-med-header-cell {
      height: 36px; padding: 0 8px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      line-height: 20px; color: #282c2f; vertical-align: middle;
    }
    /* Data rows — bg white, 36px, Regular 14px */
    .pc-db-med-row { background: #fff; }
    .pc-db-med-table td { padding: 0 8px; height: 36px; vertical-align: middle;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 20px; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .pc-db-med-route { white-space: nowrap; width: 36px; flex-shrink: 0; }
    .pc-db-med-name { width: auto; }
    .pc-db-med-dose { white-space: nowrap; text-align: right; }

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
    .pc-db-jv-section-label { font-size: 13px; font-weight: 500; color: #282c2f; margin: 8px 0 0; padding: 6px 8px; background: #f6f6f7; }
    .pc-db-jv-row { display: flex; align-items: baseline; gap: 8px; padding: 6px 8px; border-bottom: 1px solid #f4f4f5; font-size: 14px; }
    .pc-db-jv-row--own { background: transparent; border-bottom: 1px solid #f4f4f5; }
    .pc-db-jv-date { white-space: nowrap; color: #64676a; flex-shrink: 0; }
    .pc-db-jv-type { font-weight: 600; color: #282c2f; flex-shrink: 0; width: 32px; }
    .pc-db-jv-desc { flex: 1; color: #282c2f; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Observations */
    .pc-db-card--pad20 { padding: 20px; }
    .pc-obs-body { display: flex; gap: 8px; align-items: flex-start; }
    /* Labels column — flex-1, 12px Regular, line-height 16px, tightly stacked */
    .pc-obs-labels, .pc-obs-values {
      flex: 1; min-width: 0;
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 400;
      color: #282c2f; line-height: 0;
    }
    .pc-obs-labels p, .pc-obs-values p, .pc-obs-dates p {
      line-height: 16px; margin: 0 0 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .pc-obs-labels p:last-child, .pc-obs-values p:last-child, .pc-obs-dates p:last-child { margin-bottom: 0; }
    /* Arrows column — 12×12 icons, gap 4px, py 2px (aligns 12px icons in 16px rows) */
    .pc-obs-arrows {
      display: flex; flex-direction: column; align-items: flex-start;
      gap: 10px; padding: 2px 0; flex-shrink: 0;
    }
    .pc-obs-arr {
      display: inline-flex; align-items: center; justify-content: center;
      width: 12px; height: 12px; flex-shrink: 0;
    }
    /* Up arrow = Down arrow rotated -90deg */
    .pc-obs-arr--up svg { transform: rotate(-90deg); }
    /* Hidden arrow — takes space but invisible */
    .pc-obs-arr--hidden { visibility: hidden; }
    /* Dates column — shrink-0, right-aligned, secondary color */
    .pc-obs-dates {
      flex-shrink: 0; text-align: right; line-height: 0;
      font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 400;
      color: #64676a; white-space: nowrap;
    }

    /* Diagnoses */
    .pc-db-diag-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .pc-db-diag-table col.col-code { width: 44px; }
    .pc-db-diag-table col.col-name { width: auto; }
    .pc-db-diag-table col.col-date { width: 80px; }
    /* Header rows — grey bg, 14px Medium, 36px height */
    .pc-db-diag-table thead tr { background: #f6f6f7; }
    .pc-db-diag-table thead th {
      height: 36px; padding: 0 8px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      color: #282c2f; vertical-align: middle; white-space: nowrap;
    }
    .pc-db-diag-table thead th:last-child { text-align: right; white-space: nowrap; }
    /* Data rows — white bg, 14px Regular, 36px height */
    .pc-db-diag-table tbody tr { background: #fff; }
    .pc-db-diag-table tbody td {
      height: 36px; padding: 0 8px;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      color: #282c2f; vertical-align: middle; overflow: hidden;
    }
    .pc-db-diag-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pc-db-diag-date { text-align: right; white-space: nowrap; color: #64676a; }

    /* Images and Documents */
    .pc-db-count-badge {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 18px; height: 18px; border-radius: 9px;
      background: #edeeee; font-size: 11px; font-weight: 600; color: #64676a; padding: 0 5px;
    }

    /* Orders accordion (patient dashboard widget) */
    .pco-accordion {
      --bs-accordion-body-padding-x: 0;
      --bs-accordion-body-padding-y: 0;
      --bs-accordion-border-color: #e3e4e5;
      --bs-accordion-border-width: 1px;
      --bs-accordion-border-radius: 8px;
      --bs-accordion-inner-border-radius: 7px;
      --bs-accordion-btn-bg: #ffffff;
      --bs-accordion-active-bg: #ffffff;
      --bs-accordion-active-color: #282c2f;
      --bs-accordion-btn-color: #282c2f;
      --bs-accordion-btn-focus-box-shadow: none;
      --bs-accordion-btn-padding-x: 12px;
      --bs-accordion-btn-padding-y: 0;
      display: flex; flex-direction: column; gap: 6px; margin-top: 4px;
    }
    .pco-accordion .accordion-item { border: 1px solid #e3e4e5 !important; border-radius: 8px !important; overflow: hidden !important; margin: 0 !important; background: #f6f6f7 !important; }
    .pco-acc-btn { display: flex !important; align-items: center !important; gap: 8px !important; height: 36px !important; width: 100% !important; padding: 0 12px !important; background: none !important; border: none !important; }
    .pco-acc-btn::after { display: none !important; }
    .pco-btn-chevron { display: inline-flex; align-items: center; color: #64676a; flex-shrink: 0; transform: rotate(0deg); transition: transform 150ms ease; }
    .pco-acc-btn.accordion-button.collapsed .pco-btn-chevron { transform: rotate(-90deg); }
    .pco-btn-label { flex: 1; color: #282c2f; font-size: 13px; font-weight: 600; }
    .pco-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; background: #e3e4e5; color: #64676a; font-size: 11px; font-weight: 600; flex-shrink: 0; }
    .pco-badge--blue { background: #1861f2; color: #fff; }
    .pco-order-row { padding: 8px 12px; background: #f6f6f7; display: flex; flex-direction: column; gap: 2px; }
    .pco-order-headline { display: flex; align-items: center; gap: 5px; }
    .pco-urgency-icon { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; min-width: 14px; border-radius: 50%; background: #e8622a; color: #fff; font-size: 9px; font-weight: 800; flex-shrink: 0; }
    .pco-order-name { font-size: 13px; font-weight: 600; color: #282c2f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pco-order-meta { font-size: 11px; color: #64676a; }
    .pco-empty-row { padding: 8px 12px; font-size: 12px; color: #a0a3a5; font-style: italic; }
    /* Tab toggle */
    .pco-tabs { display: flex; background: #f0f1f2; border-radius: 8px; padding: 3px; gap: 2px; margin-bottom: 4px; }
    .pco-tab { flex: 1; height: 28px; border: none; border-radius: 6px; background: transparent; font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 500; color: #64676a; cursor: pointer; transition: background 120ms, color 120ms; }
    .pco-tab--active { background: #ffffff; color: #282c2f; font-weight: 600; box-shadow: 0 1px 3px 0 rgba(48,52,55,0.12); }
    .pco-tab:not(.pco-tab--active):hover { background: #e8e9ea; }

    /* Discharge summary — DS_Accordion rows */
    .pc-db-discharge-list { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
    .pc-db-discharge-item {
      display: flex; align-items: center;
      height: 48px; padding: 0 9px;
      background: #f6f6f7; border: 1px solid #fff; border-radius: 6px;
      font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 400;
      color: #282c2f; cursor: default;
    }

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
  private readonly toastService  = inject(SpineToastService);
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

  get patientTaskSections(): { label: string; items: TaskRow[] }[] {
    const tasks = this.ordersService.caTaskRows().filter(t => t.pid === this.patient.personalNumber);
    return [
      { label: 'New',         items: tasks.filter(t => t.status === 'new')         },
      { label: 'In progress', items: tasks.filter(t => t.status === 'in-progress') },
      { label: 'Completed',   items: tasks.filter(t => t.status === 'completed')   },
      { label: 'Cancelled',   items: tasks.filter(t => t.status === 'cancelled')   },
    ].filter(s => s.label === 'New' || s.label === 'In progress' || s.items.length > 0);
  }

  get patientOrderSections(): { label: string; items: OrderRow[] }[] {
    const orders = this.ordersService.caOrders().filter(o => o.pid === this.patient.personalNumber);
    return [
      { label: 'New',         items: orders.filter(o => o.status === 'new')         },
      { label: 'In progress', items: orders.filter(o => o.status === 'in-progress') },
      { label: 'Completed',   items: orders.filter(o => o.status === 'completed')   },
      { label: 'Cancelled',   items: orders.filter(o => o.status === 'cancelled')   },
    ].filter(s => s.label === 'New' || s.label === 'In progress' || s.items.length > 0);
  }

  pcoActiveTab = signal<'orders' | 'tasks'>('orders');

  trackByLabel(_i: number, s: { label: string }): string { return s.label; }

  openCreateOrder(): void {
    const ref = this.modalService.open(CreateOrderModal, {
      size: 'xl',
      scrollable: true,
      centered: true,
    });
    ref.componentInstance.patient = this.currentPatientProfile;
    ref.closed.subscribe((result: CreatedOrder) => {
      this.ordersService.addOrder(result, this.currentPatientProfile);
      this.toastService.show({ type: 'success', text: `Order "${result.name}" added successfully.` });
      this.activeModule.set('Care Actions');
    });
  }
}

