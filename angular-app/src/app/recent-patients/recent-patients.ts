import { Component, Output, EventEmitter } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';

export interface Patient {
  personalNumber: string;
  firstName: string;
  lastName: string;
  date: string;
}

@Component({
  selector: 'app-recent-patients',
  standalone: true,
  imports: [NgFor, NgClass],
  template: `
    <!-- IPHC-Patient list — matches Figma node 195:1247 exactly -->
    <div class="rp-card">

      <!-- Title: Default/H3 — Inter Medium 18px/28px -->
      <div class="rp-title">Previous patients</div>

      <!-- .Patient list table — flex column, no HTML <table> to match Figma div rows -->
      <div class="rp-table-wrap">

        <!-- Header row: rounded top, bg #edeeee, right borders between columns -->
        <div class="rp-header-row">
          <div class="rp-header-cell rp-cell-border-r">Social security number</div>
          <div class="rp-header-cell rp-cell-border-r">First name</div>
          <div class="rp-header-cell">Last name</div>
        </div>

        <!-- Data rows: alternating white / #f6f6f7, h-48px, 16px Regular text -->
        <div *ngFor="let p of patients; let i = index"
             class="rp-row"
             [ngClass]="{ 'rp-row-alt': i % 2 === 1 }"
             tabindex="0"
             (click)="patientSelected.emit({ patient: p, index: i })"
             (keydown.enter)="patientSelected.emit({ patient: p, index: i })">
          <div class="rp-cell">{{ p.personalNumber }}</div>
          <div class="rp-cell">{{ p.firstName }}</div>
          <div class="rp-cell">{{ p.lastName }}</div>
        </div>

      </div>
    </div>
  `,
  styles: `
    :host { display: block; }

    /* Card — uses Spine tokens: --bg-card-default, --borderradius_two, --softshadow */
    .rp-card {
      background: var(--bg-card-default, #ffffff);
      border-radius: var(--borderradius_two, 16px);
      box-shadow: var(--softshadow, 0 3px 6px 0 rgba(48, 52, 55, 0.10));
      width: 640px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* Title — Default/H3: Inter Medium 18px/28px, --text-primary */
    .rp-title {
      font-family: 'Inter', sans-serif;
      font-size: 18px;
      font-weight: 500;
      line-height: 28px;
      color: var(--text-primary, #282c2f);
    }

    /* Table wrapper — flex column, full width */
    .rp-table-wrap {
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    /* Header row — h-48px, rounded top --borderradius_one, overflow hidden */
    .rp-header-row {
      display: flex;
      height: 48px;
      align-items: center;
      border-radius: var(--borderradius_one, 8px) var(--borderradius_one, 8px) 0 0;
      overflow: hidden;
      flex-shrink: 0;
      width: 100%;
    }

    /* Header cells — --table-header bg, --text-primary, Inter Medium 16px */
    .rp-header-cell {
      flex: 1 0 0;
      min-width: 64px;
      height: 48px;
      display: flex;
      align-items: center;
      padding: 0 var(--spacing_one, 8px);
      background: var(--table-header, #edeeee);
      font-family: 'Inter', sans-serif;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      color: var(--text-primary, #282c2f);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Right border between header columns — uses --gray200 = #cbcccd */
    .rp-cell-border-r {
      border-right: 1px solid var(--gray200, #cbcccd);
    }

    /* Data rows — h-48px, --table-row (white) default */
    .rp-row {
      display: flex;
      height: 48px;
      align-items: center;
      background: var(--table-row, #ffffff);
      flex-shrink: 0;
      width: 100%;
      cursor: pointer;
      transition: background 120ms ease;
    }

    /* Alt rows — --table-row-alt = #f6f6f7 */
    .rp-row-alt {
      background: var(--table-row-alt, #f6f6f7);
    }

    /* Hover — --table-row-hover = --gray150 = #ddddde (both row types) */
    .rp-row:hover {
      background: var(--table-row-hover, #ddddde) !important;
    }

    /* Widen first column (Social security number) */
    .rp-header-row .rp-header-cell:first-child,
    .rp-row .rp-cell:first-child {
      flex: 2 0 0;
      min-width: 180px;
    }

    /* Data cells — flex-1, --spacing_one padding, Inter Regular 16px/24px, --text-primary */
    .rp-cell {
      flex: 1 0 0;
      min-width: 64px;
      height: 48px;
      display: flex;
      align-items: center;
      padding: 0 var(--spacing_one, 8px);
      font-family: 'Inter', sans-serif;
      font-size: 16px;
      font-weight: 400;
      line-height: 24px;
      color: var(--text-primary, #282c2f);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `
})
export class RecentPatients {
  @Output() patientSelected = new EventEmitter<{ patient: Patient; index: number }>();

  patients: Patient[] = [
    { personalNumber: '011298-12345', firstName: 'Eirik',    lastName: 'Haugen',   date: '07.02.2025' },
    { personalNumber: '280177-12368', firstName: 'Kristina', lastName: 'Strand',   date: '07.02.2025' },
    { personalNumber: '150595-67832', firstName: 'Lars',     lastName: 'Nilsen',   date: '07.02.2025' },
    { personalNumber: '210481-65450', firstName: 'Johanne',  lastName: 'Dahl',     date: '07.02.2025' },
    { personalNumber: '070789-34515', firstName: 'Olivia',   lastName: 'Helle',    date: '07.02.2025' },
    { personalNumber: '240884-54387', firstName: 'Henrik',   lastName: 'Østby',    date: '07.02.2025' },
    { personalNumber: '050502-45619', firstName: 'Anders',   lastName: 'Solberg',  date: '07.02.2025' },
    { personalNumber: '231202-78924', firstName: 'Emilie',   lastName: 'Berge',    date: '07.02.2025' },
    { personalNumber: '120492-09876', firstName: 'Ingrid',   lastName: 'Eriksen',  date: '07.02.2025' },
    { personalNumber: '130303-98742', firstName: 'Morten',   lastName: 'Johansen', date: '07.02.2025' },
  ];
}
