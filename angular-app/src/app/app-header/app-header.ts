// ============================================================
// BASELINE LOCKED — approved by PO on 6 May 2026
// DO NOT change: header height (40px), padding (0 24px 0 26px),
// background (transparent + ::before mix-blend-mode:multiply),
// chip colors, chevron SVG path, or Figma asset URLs.
// ============================================================
import { Component, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
const LOGO    = 'https://www.figma.com/api/mcp/asset/dfb8b49c-55b6-4acf-b40c-141af7ceaeba';
const CLOSE   = 'https://www.figma.com/api/mcp/asset/46bdcc04-278d-45fb-b67f-29522a56895c';
const SEARCH  = 'https://www.figma.com/api/mcp/asset/6961ec10-e686-482b-beb7-5b7d1a023bad';
const USER    = 'https://www.figma.com/api/mcp/asset/82d6e15f-a276-4760-a80b-6cc05206a745';

export interface PatientChip {
  id: string;
  name: string;
  selected: boolean;
  closeable: boolean;
}

@Component({
  selector: 'app-app-header',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <!--
      DS_Header — Figma node I2207:22162;789:24816;2129:30537
      Height: 40px (--spacing_five), padding: 0 24px 0 26px
      Background overlay: rgba(134,136,139,0.05) mix-blend-multiply
    -->
    <header class="iphc-header">
      <!-- Left: logo + patient chips -->
      <div class="header-left">
        <img [src]="logo" alt="Lifecare" class="header-logo" />
        <div class="chips-row">
          <span *ngFor="let chip of chips()"
                [class]="chip.selected ? 'chip chip-selected' : 'chip chip-unselected'"
                (click)="selectChip(chip.id)">
            {{ chip.name }}
            <img *ngIf="chip.closeable"
                 [src]="closeIcon"
                 alt="Remove"
                 class="chip-close"
                 (click)="$event.stopPropagation(); removeChip(chip.id)" />
          </span>
        </div>
      </div>

      <!-- Right: Add patient + clinician info -->
      <div class="header-right">
        <!-- Figma: DS_Basic button Type=Link secondary — transparent, border transparent -->
        <button type="button" class="add-patient-btn" (click)="addPatient()">
          <img [src]="searchIcon" alt="" class="btn-icon-img" />
          <span>Add patient</span>
        </button>

        <!-- Figma: Patient info — user icon | name | role | location | chevron -->
        <div class="patient-info">
          <img [src]="userIcon" alt="" class="user-icon" />
          <span class="patient-text">
            Robert Johan Jutukainen
            <span class="separator">  |   </span>
            Neurologist
            <span class="separator">  |   </span>
            JTH 317, esh, 2102Y
          </span>
          <!-- Inline SVG chevron — Figma PNG asset has bounding-box rendering issue at 24px -->
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="chevron-icon" aria-hidden="true">
            <path d="M8 10.5L12 14.5L16 10.5" stroke="#64676a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </header>
  `,
  styles: `
    :host { display: block; flex-shrink: 0; }

    /* DS_Header exact Figma values */
    .iphc-header {
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px 0 26px;
      position: relative;
      /* Transparent so page background shows through */
      background: transparent;
      border-bottom: 1px solid #cbcccd;
    }

    /* Figma: aria-hidden overlay rgba(134,136,139,0.05) mix-blend-multiply */
    .iphc-header::before {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(134, 136, 139, 0.05);
      mix-blend-mode: multiply;
      pointer-events: none;
    }

    /* Left */
    .header-left {
      display: flex;
      align-items: center;
      gap: 24px;
      flex-shrink: 0;
    }

    .header-logo {
      width: 20px; height: 20px; object-fit: contain; flex-shrink: 0;
    }

    /* Chips — Figma: DS_Chips, h-28px, px-13px, py-3px, rounded-16px, border white */
    .chips-row { display: flex; gap: 4px; align-items: center; }

    .chip {
      display: inline-flex; align-items: center; gap: 4px;
      height: 28px; padding: 3px 13px;
      border-radius: 16px; border: 1px solid #fff;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 20px; cursor: pointer; user-select: none; white-space: nowrap;
    }
    /* Figma: selected = bg var(--slate-200, #d1d4df), text var(--text-dark, #282c2f) */
    .chip-selected   { background: #d1d4df; color: #282c2f; }
    /* Figma: unselected = bg var(--gray100, #edeeee), text var(--gray750, #64676a) */
    .chip-unselected { background: #edeeee; color: #64676a; }

    .chip-close {
      width: 12px; height: 16px; object-fit: contain; cursor: pointer; flex-shrink: 0;
    }

    /* Right */
    .header-right {
      display: flex; align-items: center; gap: 24px; flex-shrink: 0;
    }

    /* Add patient — Figma: DS_Basic button Link secondary — transparent, h-32px, px-9px, rounded-6px */
    .add-patient-btn {
      display: inline-flex; align-items: center; gap: 4px;
      height: 32px; padding: 1px 9px;
      background: transparent; border: 1px solid transparent;
      border-radius: 6px; cursor: pointer;
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500;
      line-height: 20px; color: #282c2f; white-space: nowrap;
    }
    .add-patient-btn:hover { background: rgba(134,136,139,0.08); }
    .btn-icon-img { width: 24px; height: 24px; object-fit: contain; flex-shrink: 0; }

    /* Patient info — Figma: gap-9px, Inter Regular 14px #64676a */
    .patient-info {
      display: flex; align-items: center; gap: 9px; cursor: pointer;
    }
    .user-icon   { width: 24px; height: 24px; object-fit: contain; flex-shrink: 0; }
    .chevron-icon { width: 24px; height: 24px; object-fit: contain; flex-shrink: 0; }
    .patient-text {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 20px; color: #64676a; white-space: nowrap;
    }
    .separator { color: #cbcccd; }
  `
})
export class AppHeader {
  logo      = LOGO;
  closeIcon = CLOSE;
  searchIcon = SEARCH;
  userIcon  = USER;

  chips = signal<PatientChip[]>([
    { id: 'troy',  name: 'Troy Karlsson',  selected: true,  closeable: true  },
    { id: 'danny', name: 'Danny Kennedy', selected: false, closeable: false },
  ]);

  selectChip(id: string) {
    this.chips.update(l => l.map(c => ({ ...c, selected: c.id === id })));
  }
  removeChip(id: string) {
    this.chips.update(l => {
      const next = l.filter(c => c.id !== id);
      if (next.length && !next.some(c => c.selected)) next[0].selected = true;
      return next;
    });
  }
  addPatient() {
    const name = prompt('Add patient (prototype stub):');
    if (!name?.trim()) return;
    const id = name.toLowerCase().replace(/\s+/g, '-');
    this.chips.update(l => [...l, { id, name, selected: false, closeable: true }]);
  }
}
