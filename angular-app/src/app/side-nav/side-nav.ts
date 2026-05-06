// ============================================================
// BASELINE LOCKED — approved by PO on 6 May 2026
// DO NOT change: nav width (72px), icon sizes (48x48px),
// active Home background (#babbbd), background:transparent,
// or Figma asset URLs.
// Added: Care Actions button (Figma LOP-Order-Task-Management DS_Main-menu)
//        and viewChange Output for view switching.
// ============================================================
import { Component, Input, Output, EventEmitter } from '@angular/core';
const HAMBURGER    = 'https://www.figma.com/api/mcp/asset/611fa321-74d4-461e-b9a4-81f0395735f8';
const HOME         = 'https://www.figma.com/api/mcp/asset/894edf9f-16a6-4bfc-a42a-c8013e1f23c5';
const SIGNATURE    = 'https://www.figma.com/api/mcp/asset/32d82d36-3a08-421a-aadc-c9f1437d1dd7';
const BOOK         = 'https://www.figma.com/api/mcp/asset/e3127ecc-2458-456a-93b4-e9c4f3885901';
const GRAPH        = 'https://www.figma.com/api/mcp/asset/e575811b-2e43-4bdd-afd0-11c7dfd13489';
const MORE_NAV     = 'https://www.figma.com/api/mcp/asset/816c4ad1-8b60-4082-9487-caaaa4ac21d4';
// Care Actions icon — Figma file Ll7iA3mq02soaRJ0N84EEI, DS_Main-menu node 92:19639
const CARE_ACTIONS = 'https://www.figma.com/api/mcp/asset/600c0dd1-9cae-445c-8435-fe4423247398';

@Component({
  selector: 'app-side-nav',
  standalone: true,
  template: `
    <!--
      IPHC_Menu — Figma node I2207:22162;789:24818
      Width: 72px, padding: 16px 12px, gap: 4px between items
      Icon buttons: 48x48px, rounded 8px
      Home is active: bg var(--color-secondary-pressed, #babbbd)
      Care Actions active: bg var(--container-bg-3, #ddddde) — from Figma DS_Main-menu
    -->
    <nav class="iphc-menu" aria-label="Application navigation">
      <!-- Hamburger — no bg -->
      <button type="button" class="nav-btn" aria-label="Toggle menu">
        <img src="${HAMBURGER}" alt="" class="nav-icon" />
      </button>

      <!-- Care Actions — active when care-actions view is shown -->
      <button type="button"
              class="nav-btn nav-btn-labeled"
              [class.nav-btn-active-care]="activeView === 'care-actions'"
              aria-label="Care Actions"
              [attr.aria-current]="activeView === 'care-actions' ? 'page' : null"
              (click)="viewChange.emit('care-actions')">
        <img src="${CARE_ACTIONS}" alt="" class="nav-icon" />
        <span class="nav-btn-label">Care Act...</span>
      </button>

      <!-- Home — active (bg #babbbd) when home view is shown -->
      <button type="button"
              class="nav-btn"
              [class.nav-btn-active]="activeView === 'home'"
              aria-label="Home"
              [attr.aria-current]="activeView === 'home' ? 'page' : null"
              (click)="viewChange.emit('home')">
        <img src="${HOME}" alt="" class="nav-icon" />
      </button>

      <!-- "Pasient" label below home — Figma: Inter Regular 14px #64676a, text-ellipsis -->
      <span class="menu-label">Pasient</span>

      <!-- Signature -->
      <button type="button" class="nav-btn" aria-label="Signatures">
        <img src="${SIGNATURE}" alt="" class="nav-icon" />
      </button>

      <!-- Book / Notes -->
      <button type="button" class="nav-btn" aria-label="Notes">
        <img src="${BOOK}" alt="" class="nav-icon" />
      </button>

      <!-- Graph / Statistics -->
      <button type="button" class="nav-btn" aria-label="Statistics">
        <img src="${GRAPH}" alt="" class="nav-icon" />
      </button>

      <!-- More -->
      <button type="button" class="nav-btn" aria-label="More">
        <img src="${MORE_NAV}" alt="" class="nav-icon" />
      </button>
    </nav>
  `,
  styles: `
    :host { display: block; flex-shrink: 0; }

    /* IPHC_Menu — Figma: w-72px, px-12px, py-16px, flex-col, gap-4px */
    .iphc-menu {
      width: 72px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 12px;
      gap: 4px;
    }

    /* DS_Icon button — Figma: 48x48, rounded-8px, bg transparent by default */
    .nav-btn {
      display: flex; align-items: center; justify-content: center;
      width: 48px; height: 48px; min-width: 48px; min-height: 48px;
      border-radius: 8px; border: none;
      background: transparent; cursor: pointer;
      padding: 0; flex-shrink: 0;
    }
    .nav-btn:hover { background: #edeeee; }

    /* Home active — Figma: bg var(--color-secondary-pressed, #babbbd) */
    .nav-btn-active { background: #babbbd !important; }

    /* Care Actions active — Figma DS_Main-menu: bg var(--container-bg-3, #ddddde) */
    .nav-btn-active-care { background: #ddddde !important; }

    /* Icon image — 24x24, centered */
    .nav-icon { width: 24px; height: 24px; object-fit: contain; display: block; }

    /* Labeled nav button — flex-col to stack icon + label, same 48x48 footprint */
    .nav-btn-labeled {
      flex-direction: column; gap: 0; height: 48px; padding: 4px 2px;
      justify-content: center;
    }

    /* Label inside nav button — Figma DS_menu button: Inter Regular 10px #282c2f */
    .nav-btn-label {
      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 400;
      line-height: 12px; color: #282c2f;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      max-width: 100%; text-align: center;
    }

    /* Pasient label — Figma: Inter Regular 14px #64676a, w-full, text-ellipsis */
    .menu-label {
      font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 20px; color: #64676a;
      width: 100%; text-align: center;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
  `
})
export class SideNav {
  @Input() activeView: string = 'home';
  @Output() viewChange = new EventEmitter<string>();
}
