// ============================================================
// BASELINE LOCKED — approved by PO on 6 May 2026
// DO NOT change: header height (40px), padding (0 24px 0 26px),
// background (transparent + ::before mix-blend-mode:multiply),
// chip colors, chevron SVG path, or Figma asset URLs.
// ============================================================
import { Component, signal, Input, Output, EventEmitter } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
const LOGO    = 'https://www.figma.com/api/mcp/asset/f28f7b14-d5ee-4dcc-9b92-6390d205ee04'; // Lifecare text logo 96.25×20px
const CLOSE   = 'https://www.figma.com/api/mcp/asset/d32f72e1-2d4c-4a3f-9c8a-f82e35557d80'; // chip close X 10.5×14.5px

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
        <!-- Figma: thin-line outline search icon, ~18px, no button chrome -->
        <button type="button" class="search-btn" (click)="addPatient()" aria-label="Search / Add patient">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M19.6094 17.7951L17.1449 15.4077C17.9359 14.2878 18.4 12.9343 18.4 11.475C18.4 7.62273 15.1764 4.5 11.2 4.5C7.22357 4.5 4 7.62273 4 11.475C4 15.3273 7.22357 18.45 11.2 18.45C12.7063 18.45 14.1036 18.0004 15.2595 17.2342L17.7239 19.6216C17.9843 19.8738 18.325 20 18.6666 20C19.0083 20 19.3489 19.8738 19.6094 19.6216C20.1302 19.117 20.1302 18.2997 19.6094 17.7951ZM6.66666 11.475C6.66666 9.05349 8.70037 7.08333 11.2 7.08333C13.6996 7.08333 15.7333 9.05349 15.7333 11.475C15.7333 13.8965 13.6996 15.8667 11.2 15.8667C8.70037 15.8667 6.66666 13.8965 6.66666 11.475Z" fill="#64676A"/>
          </svg>
        </button>

        <!-- Figma: circular grey avatar before clinician name -->
        <div class="patient-info">
          <span class="user-avatar" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="11" fill="#c8cad0"/>
              <circle cx="11" cy="8.5" r="3" fill="#86888b"/>
              <path d="M4.5 18.5C4.5 15.0 7.46 12.5 11 12.5C14.54 12.5 17.5 15.0 17.5 18.5" stroke="#86888b" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            </svg>
          </span>
          <span class="patient-text">
            Dr. Sabine Keller
            <span class="separator">  |   </span>
            Emergency Doctor
            <span class="separator">  |   </span>
            Notfallzentrum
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

    /* DS_Header — Figma: rgba(134,136,139,0.05) over body texture, grey bottom border */
    .iphc-header {
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px 0 26px;
      position: relative;
      background: rgba(134, 136, 139, 0.05);
      border-bottom: 1px solid #cbcccd;
    }

    /* Left */
    .header-left {
      display: flex;
      align-items: center;
      gap: 24px;
      flex-shrink: 0;
    }

    .header-logo {
      width: 96.25px; height: 20px; object-fit: contain; flex-shrink: 0;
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
      width: 10.5px; height: 14.5px; object-fit: contain; cursor: pointer; flex-shrink: 0;
    }

    /* Right */
    .header-right {
      display: flex; align-items: center; gap: 24px; flex-shrink: 0;
    }

    /* Search button — Figma: thin-line outline magnifying glass, no border, transparent bg */
    .search-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 32px; height: 32px;
      background: transparent; border: none;
      border-radius: 6px; cursor: pointer; padding: 0; flex-shrink: 0;
    }
    .search-btn:hover { background: rgba(134,136,139,0.08); }

    /* Patient info — Figma: gap-9px, Inter Regular 14px #64676a */
    .patient-info {
      display: flex; align-items: center; gap: 9px; cursor: pointer;
    }
    /* User avatar — 22px inline SVG circle, flex-shrink 0 */
    .user-avatar { display: inline-flex; flex-shrink: 0; }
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

  chips = signal<PatientChip[]>([]);

  @Output() patientDismissed = new EventEmitter<void>();

  @Input() set selectedPatient(p: { id: string; name: string } | null) {
    if (!p) { this.chips.set([]); return; }
    this.chips.update(existing => {
      const already = existing.find(c => c.id === p.id);
      if (already) return existing.map(c => ({ ...c, selected: c.id === p.id }));
      return [{ id: p.id, name: p.name, selected: true, closeable: true }];
    });
  }

  selectChip(id: string) {
    this.chips.update(l => l.map(c => ({ ...c, selected: c.id === id })));
  }
  removeChip(id: string) {
    this.chips.update(l => l.filter(c => c.id !== id));
    this.patientDismissed.emit();
  }
  addPatient() {
    const name = prompt('Add patient (prototype stub):');
    if (!name?.trim()) return;
    const id = name.toLowerCase().replace(/\s+/g, '-');
    this.chips.update(l => [...l, { id, name, selected: false, closeable: true }]);
  }
}
