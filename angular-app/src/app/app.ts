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
import { PatientContext } from './patient-context/patient-context';
import { Settings } from './settings/settings';
import { SpineToastsContainer } from '@spine/web-theme';
import type { Patient } from './recent-patients/recent-patients';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppHeader, SideNav, Dashboard, CareActions, PatientContext, Settings, SpineToastsContainer],
  template: `
    <div class="app-shell">
      <app-app-header />
      <div class="app-body">
        @if (activeView() !== 'patient' && activeView() !== 'settings') {
          <app-side-nav
            [activeView]="activeView()"
            (viewChange)="onViewChange($event)" />
        }
        @if (activeView() === 'home') {
          <app-dashboard
            (patientSelected)="openPatient($event)" />
        } @else if (activeView() === 'patient') {
          <app-patient-context
            [patient]="selectedPatient()!"
            [patientIndex]="selectedPatientIndex()"
            (back)="activeView.set('home')" />
        } @else if (activeView() === 'settings') {
          <app-settings (back)="activeView.set(previousView())" />
        } @else {
          <app-care-actions />
        }
      </div>
      <spine-toasts-container />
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
  activeView    = signal<string>('home');
  previousView  = signal<string>('home');
  selectedPatient = signal<Patient | null>(null);
  selectedPatientIndex = signal<number>(0);

  onViewChange(view: string) {
    if (view === 'settings') {
      this.previousView.set(this.activeView());
    }
    this.activeView.set(view);
  }

  openPatient(event: { patient: Patient; index: number }) {
    this.selectedPatient.set(event.patient);
    this.selectedPatientIndex.set(event.index);
    this.activeView.set('patient');
  }
}
