import { Component, Output, EventEmitter } from '@angular/core';
import { NgFor } from '@angular/common';

export interface Patient {
  personalNumber: string;
  firstName: string;
  lastName: string;
  date: string;
}

@Component({
  selector: 'app-recent-patients',
  standalone: true,
  imports: [NgFor],
  template: `
    <!-- Spine card — uses var(--softshadow), var(--bg-card-default), var(--borderradius_one-and-half) -->
    <div class="card rp-card">
      <div class="card-body p-0 rp-body">

        <!-- Card title row — Spine card-title gives correct font-weight/size -->
        <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom flex-shrink-0">
          <span class="fw-medium">Tidligere pasienter</span>
        </div>

        <div class="rp-scroll">
        <!--
          Spine .table:
           - extends .table-hover (built-in, no extra class needed)
           - sets --bs-table-striped-bg: var(--table-row-alt, #f6f6f7) for odd rows
           - sets row height: var(--spacing_five, 40px)
           - thead th gets right-border via var(--light-border, #cbcccd)
           table-layout overridden to auto so Personnummer column gets more space
        -->
        <table class="table table-striped mb-0" style="table-layout:auto">
          <colgroup>
            <col />                          <!-- Personnummer: auto (widest content) -->
            <col style="width:64px" />       <!-- Action: exactly 64px (Figma DS_cell) -->
            <col />                          <!-- Förnamn: auto -->
            <col />                          <!-- Efternamn: auto -->
            <col />                          <!-- SFM changes: auto -->
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Personnummer</th>
              <th scope="col" class="col-action">Sende</th>
              <th scope="col">Förnamn</th>
              <th scope="col">Efternamn</th>
              <th scope="col">SFM changes</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of patients; let i = index" tabindex="0"
                class="rp-row-clickable"
                (click)="patientSelected.emit({ patient: p, index: i })"
                (keydown.enter)="patientSelected.emit({ patient: p, index: i })">
              <td>{{ p.personalNumber }}</td>
              <td class="col-action">
                <!-- Spine DS_Icon button: btn btn-secondary btn-icon, icon-more from Spine icon set -->
                <button type="button" class="btn btn-secondary btn-icon btn-sm"
                        [attr.aria-label]="'More for ' + p.firstName + ' ' + p.lastName">
                  <i class="icon icon-more icon-size-3"></i>
                </button>
              </td>
              <td>{{ p.firstName }}</td>
              <td>{{ p.lastName }}</td>
              <td>{{ p.date }}</td>
            </tr>
          </tbody>
        </table>

        </div><!-- /rp-scroll -->
      </div>
    </div>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .rp-card { height: 100%; display: flex; flex-direction: column; overflow: hidden; max-width: 900px; }
    .rp-body { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; }
    .rp-scroll { flex: 1; overflow-y: auto; min-height: 0; }

    /* Action column: 64px wide, centred — matches Figma DS_cell w-[64px] */
    .rp-row-clickable { cursor: pointer; }
    .rp-row-clickable:hover td { background: #f0f4ff !important; }
  `
})
export class RecentPatients {
  @Output() patientSelected = new EventEmitter<{ patient: Patient; index: number }>();

  // Exact patient data from the Figma / screenshot reference
  patients: Patient[] = [
    { personalNumber: '011298-12345', firstName: 'Eirik',   lastName: 'Haugen',   date: '07.02.2025' },
    { personalNumber: '280177-12368', firstName: 'Kristina', lastName: 'Strand',  date: '07.02.2025' },
    { personalNumber: '150595-67832', firstName: 'Lars',    lastName: 'Nilsen',   date: '07.02.2025' },
    { personalNumber: '210481-65450', firstName: 'Johanne', lastName: 'Dahl',     date: '07.02.2025' },
    { personalNumber: '070789-34515', firstName: 'Olivia',  lastName: 'Helle',    date: '07.02.2025' },
    { personalNumber: '240884-54387', firstName: 'Henrik',  lastName: 'Østby',    date: '07.02.2025' },
    { personalNumber: '050502-45619', firstName: 'Anders',  lastName: 'Solberg',  date: '07.02.2025' },
    { personalNumber: '231202-78924', firstName: 'Emilie',  lastName: 'Berge',    date: '07.02.2025' },
    { personalNumber: '120492-09876', firstName: 'Ingrid',  lastName: 'Eriksen',  date: '07.02.2025' },
    { personalNumber: '130303-98742', firstName: 'Morten',  lastName: 'Johansen', date: '07.02.2025' },
  ];
}
