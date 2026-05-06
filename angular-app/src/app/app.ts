// ============================================================
// BASELINE LOCKED — approved by PO on 6 May 2026
// DO NOT change: app-shell must stay background:transparent
// so the body background image shows through.
// Added: activeView signal + CareActions component for view switching.
// ============================================================
import { Component, signal } from '@angular/core';
import { AppHeader } from './app-header/app-header';
import { SideNav } from './side-nav/side-nav';
import { Dashboard } from './dashboard/dashboard';
import { CareActions } from './care-actions/care-actions';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppHeader, SideNav, Dashboard, CareActions],
  template: `
    <div class="app-shell">
      <app-app-header />
      <div class="app-body">
        <app-side-nav
          [activeView]="activeView()"
          (viewChange)="activeView.set($event)" />
        @if (activeView() === 'home') {
          <app-dashboard />
        } @else {
          <app-care-actions />
        }
      </div>
    </div>
  `,
  styles: `
    .app-shell {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      background: transparent; /* let body background show through */
    }
    .app-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }
  `
})
export class App {
  activeView = signal<string>('home');
}
