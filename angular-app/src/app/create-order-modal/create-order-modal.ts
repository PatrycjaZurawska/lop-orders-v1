/*
  ASSUMPTIONS AND DEFERRALS
  - Spec shows two approaches; this prototype implements Approach 2 (task-first, schedule collapsed).
  - "Save as template" triggers a SpineToastService success toast but does not persist (mocked).
  - "On behalf of" uses ng-select dropdown with mocked clinician list.
  - Default schedule panel is fully interactive but mocked (no backend).
  - Billing region change re-runs auto-suggest but does not retroactively confirm codes.
  - Billing catalogue is mocked with 8 entries; real catalogue would be a backend API.
  - LEP duration is pre-filled per catalogue entry; real system would use code metadata.
  - Person-within-role sub-picker is a text input placeholder per spec note.
  - Schedule preview timeline uses a simple CSS bar with dot markers.
  - Task assignee quick-picks are mocked (Nurse, Doctor, Dr. Patel, Dr. Smith, Ward nurse, Physio).
  - Responsible "Person" option uses ng-select with mocked clinician list.
*/
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { SpineChip, SpineDecorativeBadge, SpineDecorativeChip, SpineToastService } from '@spine/web-theme';
import type { OrderDetail, OrderDetailTask } from '../orders.service';

export interface CreatedOrder {
  type: string;
  name: string;
  urgency: string;
  clinicalIntent: string;
  tasks: TaskDraft[];
  responsible: { kind: 'person' | 'role' | 'unit'; value: string };
  createdBy: string;
  onBehalfOf: string;
}

export interface TaskDraft {
  id: string;
  name: string;                      // task name (from catalogue or free text)
  catalogueDesc: string;             // description from catalogue (empty if free-typed)
  descOverride: string | null;       // null = inherit from order clinicalIntent
  assigneeOverride: string | null;   // null = inherit from order responsibleValue
  schedFreqOverride: string | null;  // null = inherit from order default frequency
  schedTimeOverride: string | null;  // null = inherit from order defaultTime
  billingCode: string | null;
  billingStatus: 'none' | 'auto' | 'confirmed';
  billingDuration: number | null;    // LEP minutes (Switzerland only)
  expanded: boolean;
}

const QUICK_PICKS = ['Nurse', 'Doctor', 'Dr. Patel', 'Dr. Smith', 'Ward nurse', 'Physio'];
const FREQ_OPTIONS = [
  'Once', 'Daily', '2× daily', '3× daily', '4× daily',
  'Every 4h', 'Every 6h', 'Every 8h', 'Every 12h', 'Weekly', 'If needed',
];
const ROLES = [
  'Nurse', 'Doctor', 'Ward nurse', 'Physiotherapist', 'Resident',
  'Specialist nurse', 'Neurologist', 'Cardiologist', 'Radiologist',
  'Anaesthesiologist', 'Dietitian', 'Social worker', 'Occupational therapist',
];
const UNITS = [
  'Ward 2A', 'Ward 2B', 'Ward 3A', 'Ward 3B', 'ICU', 'HDU',
  'Emergency', 'Day surgery', 'Outpatient clinic', 'Radiology', 'Pharmacy',
];
const ON_BEHALF_CLINICIANS = [
  { id: '1', name: 'Dr. Anna Eriksson', role: 'Attending Physician' },
  { id: '2', name: 'Dr. Marcus Berg', role: 'Resident' },
  { id: '3', name: 'Lena Holm', role: 'Head Nurse' },
  { id: '4', name: 'Dr. Sofia Lindqvist', role: 'Neurologist' },
  { id: '5', name: 'Peter Ström', role: 'Nurse Practitioner' },
  { id: '6', name: 'Dr. Karl Johansson', role: 'Senior Consultant' },
];
const PERSONS = [
  { id: 'p1', name: 'Dr. Anna Eriksson' },
  { id: 'p2', name: 'Dr. Marcus Berg' },
  { id: 'p3', name: 'Lena Holm' },
  { id: 'p4', name: 'Dr. Sofia Lindqvist' },
  { id: 'p5', name: 'Peter Ström' },
  { id: 'p6', name: 'Dr. Karl Johansson' },
];

interface CatalogueEntry {
  name: string;
  desc: string;
  role: string;
  freq: string;
  billing: Record<string, { code: string; duration?: number } | null>;
}

const TASK_CATALOGUE: CatalogueEntry[] = [
  { name: 'Blood pressure check',      desc: 'Measure and document systolic and diastolic blood pressure.',        role: 'Nurse',  freq: 'Daily',    billing: { CH: { code: 'LEP-A1', duration: 5  }, DE: { code: 'OPS 1-715' }, SE: { code: 'NKPK-AP01' }, NO: { code: 'ICPC-A97' }, AT: { code: 'MEL VK10' } } },
  { name: 'Blood glucose check',        desc: 'Capillary blood glucose measurement and documentation.',             role: 'Nurse',  freq: '3× daily', billing: { CH: { code: 'LEP-A2', duration: 5  }, DE: { code: 'OPS 1-717' }, SE: { code: 'NKPK-AP01' }, NO: null,               AT: { code: 'MEL LA20' } } },
  { name: 'Wound dressing',             desc: 'Inspect and re-dress surgical wound with sterile technique.',         role: 'Nurse',  freq: 'Daily',    billing: { CH: { code: 'LEP-B1', duration: 15 }, DE: { code: 'OPS 5-916' }, SE: { code: 'NKPK-AP03' }, NO: { code: 'ICPC-S97' }, AT: { code: 'MEL WV15' } } },
  { name: 'Medication administration',  desc: 'Administer prescribed medication per patient medication chart.',      role: 'Nurse',  freq: '2× daily', billing: { CH: { code: 'LEP-A4', duration: 10 }, DE: { code: 'OPS 6-005' }, SE: { code: 'NKPK-AP02' }, NO: null,               AT: { code: 'MEL MG05' } } },
  { name: 'Physiotherapy session',      desc: 'Post-operative mobility exercises and gait training.',                role: 'Physio', freq: 'Daily',    billing: { CH: { code: 'LEP-C2', duration: 30 }, DE: { code: 'OPS 8-562' }, SE: null,               NO: null,               AT: { code: 'MEL PT30' } } },
  { name: 'Neurological assessment',    desc: 'Glasgow Coma Scale scoring and pupillary response check.',            role: 'Nurse',  freq: '4× daily', billing: { CH: { code: 'LEP-A5', duration: 10 }, DE: { code: 'OPS 1-202' }, SE: null,               NO: { code: 'ICPC-N17' }, AT: { code: 'MEL NE10' } } },
  { name: 'Pain assessment',            desc: 'Numeric pain rating scale documentation and response.',              role: 'Nurse',  freq: '3× daily', billing: { CH: { code: 'LEP-A3', duration: 5  }, DE: null,               SE: { code: 'NKPK-AP01' }, NO: null,               AT: { code: 'MEL SC05' } } },
  { name: 'Fluid balance chart',        desc: 'Record and total intake and output for each nursing shift.',          role: 'Nurse',  freq: 'Daily',    billing: { CH: { code: 'LEP-A1', duration: 8  }, DE: { code: 'OPS 1-651' }, SE: { code: 'NKPK-AP01' }, NO: { code: 'ICPC-A97' }, AT: { code: 'MEL VK10' } } },
];

const BILLING_CODES: Record<string, Array<{ code: string; label: string; duration?: number }>> = {
  CH: [
    { code: 'LEP-A1', label: 'Observation / monitoring', duration: 5 },
    { code: 'LEP-A2', label: 'Blood glucose measurement', duration: 5 },
    { code: 'LEP-A3', label: 'Pain assessment', duration: 5 },
    { code: 'LEP-A4', label: 'Medication administration', duration: 10 },
    { code: 'LEP-A5', label: 'Neurological assessment', duration: 10 },
    { code: 'LEP-B1', label: 'Wound care / dressing', duration: 15 },
    { code: 'LEP-B2', label: 'Catheter care', duration: 12 },
    { code: 'LEP-C1', label: 'Patient mobility support', duration: 20 },
    { code: 'LEP-C2', label: 'Physiotherapy session', duration: 30 },
    { code: 'LEP-D1', label: 'Patient education', duration: 15 },
  ],
  DE: [
    { code: 'OPS 1-715', label: 'Monitoring of vital parameters' },
    { code: 'OPS 1-717', label: 'Blood glucose measurement' },
    { code: 'OPS 5-916', label: 'Wound closure and dressing' },
    { code: 'OPS 6-005', label: 'Drug administration' },
    { code: 'OPS 8-562', label: 'Physiotherapy' },
    { code: 'OPS 1-202', label: 'Neurological examination' },
    { code: 'OPS 1-651', label: 'Fluid balance monitoring' },
  ],
  SE: [
    { code: 'NKPK-AP01', label: 'Observation och bedömning' },
    { code: 'NKPK-AP02', label: 'Läkemedelsadministration' },
    { code: 'NKPK-AP03', label: 'Sårvård' },
    { code: 'NKPK-AP04', label: 'Patientutbildning' },
  ],
  NO: [
    { code: 'ICPC-A97', label: 'Monitoring / observation' },
    { code: 'ICPC-N17', label: 'Neurological assessment' },
    { code: 'ICPC-S97', label: 'Wound care' },
  ],
  AT: [
    { code: 'MEL VK10', label: 'Vitalzeichenkontrolle (vital signs)' },
    { code: 'MEL LA20', label: 'Labormessung am Bett (bedside lab)' },
    { code: 'MEL WV15', label: 'Wundversorgung (wound care)' },
    { code: 'MEL MG05', label: 'Medikamentengabe (drug administration)' },
    { code: 'MEL PT30', label: 'Physiotherapie (physiotherapy)' },
    { code: 'MEL NE10', label: 'Neurologische Einschätzung (neuro assessment)' },
    { code: 'MEL SC05', label: 'Schmerzerfassung (pain assessment)' },
    { code: 'MEL PB15', label: 'Patientenbeobachtung (patient observation)' },
    { code: 'MEL KP20', label: 'Körperpflege (personal hygiene care)' },
    { code: 'MEL MB10', label: 'Mobilisierung (mobilisation support)' },
  ],
};

const BILLING_REGIONS = [
  { value: 'CH', label: 'Switzerland (LEP)' },
  { value: 'AT', label: 'Austria (MEL)' },
  { value: 'DE', label: 'Germany (OPS)' },
  { value: 'SE', label: 'Sweden (NKPK)' },
  { value: 'NO', label: 'Norway (ICPC)' },
];

const URGENCY_CHIPS: Array<{ value: string; color: 'gray' | 'blue' | 'green' | 'red' | 'orange' | 'yellow' }> = [
  { value: 'Routine', color: 'green' },
  { value: 'Normal', color: 'blue' },
  { value: 'High', color: 'orange' },
  { value: 'Critical', color: 'red' },
];

const DEFAULT_FREQ_OPTIONS = [
  { value: 'no-default', label: 'No default' },
  { value: 'Once', label: 'Once' },
  { value: 'Daily', label: 'Daily' },
  { value: '2× daily', label: '2× daily' },
  { value: '3× daily', label: '3× daily' },
  { value: 'Every 8h', label: 'Every 8h' },
  { value: 'Every 12h', label: 'Every 12h' },
  { value: 'Weekly', label: 'Weekly' },
  { value: 'If needed', label: 'If needed' },
  { value: 'advanced', label: 'Advanced' },
];

const FREQ_CHIPS: Array<{ key: string; label: string } | null> = [
  { key: 'Once', label: 'Once' },
  { key: 'Daily', label: 'Daily' },
  { key: '2× daily', label: '2× daily' },
  { key: '3× daily', label: '3× daily' },
  { key: '4× daily', label: '4× daily' },
  null,
  { key: 'Every 4h', label: 'Every 4h' },
  { key: 'Every 6h', label: 'Every 6h' },
  { key: 'Every 8h', label: 'Every 8h' },
  { key: 'Every 12h', label: 'Every 12h' },
  null,
  { key: 'Weekly', label: 'Weekly' },
  null,
  { key: 'Custom', label: 'Custom…' },
];

const DEFAULT_BUBBLE_TIMES: Record<string, string[]> = {
  'Once':      ['08:00'],
  'Daily':     ['08:00'],
  '2× daily':  ['08:00', '20:00'],
  '3× daily':  ['06:00', '14:00', '22:00'],
  '4× daily':  ['06:00', '12:00', '18:00', '00:00'],
  'Every 4h':  ['02:00', '06:00', '10:00', '14:00', '18:00', '22:00'],
  'Every 6h':  ['00:00', '06:00', '12:00', '18:00'],
  'Every 8h':  ['00:00', '08:00', '16:00'],
  'Every 12h': ['00:00', '12:00'],
  'Weekly':    ['08:00'],
};

let taskIdSeq = 1;

@Component({
  selector: 'app-create-order-modal',
  templateUrl: './create-order-modal.html',
  styleUrl: './create-order-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, NgSelectModule, SpineChip, SpineDecorativeBadge, SpineDecorativeChip],
})
export class CreateOrderModal implements OnInit {
  // ── Services ─────────────────────────────────────────────────────────────
  readonly activeModal = inject(NgbActiveModal);
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(SpineToastService);

  // ── Patient data — set on componentInstance before NgbModal.open() ───────
  patient?: { name: string; pid: string };

  // ── Edit mode — set on componentInstance by CareActions when editing ──────
  editMode      = false;
  editingDetail?: OrderDetail;
  /** Tasks from the existing order that are NOT planned (cannot be changed). */
  editLockedTasks: OrderDetailTask[] = [];

  ngOnInit(): void {
    if (this.editMode && this.editingDetail) {
      const d = this.editingDetail;
      this.form.patchValue({
        type:             d.id ? 'General' : 'General',   // type not stored in detail — default
        orderName:        '', // populated below per orderName not in detail
        clinicalIntent:   d.clinicalIntent,
        responsibleKind:  d.responsibleKind,
        responsibleValue: d.responsibleValue,
      });
      this.urgency.set(d.urgency);
      this.editLockedTasks = d.tasks.filter(t => t.status !== 'new');
      // Convert new (unstarted) tasks to TaskDraft for editing
      const drafts: TaskDraft[] = d.tasks
        .filter(t => t.status === 'new')
        .map(t => ({
          id:                 `edit-${taskIdSeq++}`,
          name:               t.name,
          catalogueDesc:      '',
          descOverride:       null,
          assigneeOverride:   t.assignee ?? null,
          schedFreqOverride:  t.freq ?? null,
          schedTimeOverride:  t.schedTimes?.[0] ?? null,
          billingCode:        null,
          billingStatus:      'none' as const,
          billingDuration:    null,
          expanded:           false,
        }));
      this.tasks.set(drafts);
    }
  }

  // ── Reactive form (main order fields) ────────────────────────────────────
  form = this.fb.group({
    type: ['General'],
    orderName: ['', Validators.required],
    clinicalIntent: [''],
    responsibleKind: ['Role'],
    responsibleValue: [''],
    responsiblePersonWithin: [''],
  });

  // ── UI state signals ──────────────────────────────────────────────────────
  orderMode = signal<'single' | 'set'>('single');
  selectedTemplate = signal('');
  tasks = signal<TaskDraft[]>([]);
  newTaskText = signal('');
  urgency = signal<string>('Normal');
  showAdvancedSchedule = signal(false);
  billingRegion = signal('CH');
  showCatalogue = signal(false);
  billingQueryMap = signal<Record<string, string>>({});
  onBehalfOf = signal<{ id: string; name: string; role: string } | null>(null);

  // ── Default schedule signals ──────────────────────────────────────────────
  defaultFrequency = signal('no-default');
  defaultTime = signal('08:00');
  activeDays = signal<'all' | 'weekdays' | 'specific'>('all');
  selectedDays = signal<Record<string, boolean>>({
    Mon: false, Tue: false, Wed: false, Thu: false,
    Fri: false, Sat: false, Sun: false,
  });

  // ── Advanced schedule signals ─────────────────────────────────────────────
  advFreq = signal('Daily');
  bubbleTimes = signal<string[]>(['08:00']);
  editingBubbleIdx = signal<number | null>(null);
  advancedConfigured = signal(false);
  daysOpen = signal(false);
  advEndUnit = signal('until-cancelled');
  advEndNum = signal(7);
  advStartDate = signal('');
  advStartTime = signal('08:00');
  // Custom interval
  customIntervalN = signal(4);
  customIntervalUnit = signal<'hours' | 'days' | 'weeks'>('hours');

  // ── Constants ─────────────────────────────────────────────────────────────
  readonly quickPicks = QUICK_PICKS;
  readonly freqOptions = FREQ_OPTIONS;
  readonly orderTypes = [
    { value: 'lab',    label: 'Laboratory' },
    { value: 'rad',    label: 'Radiology' },
    { value: 'med',    label: 'Medication' },
    { value: 'proc',   label: 'Procedure' },
    { value: 'consult',label: 'Consultation' },
    { value: 'nursing',label: 'Nursing care' },
    { value: 'diet',   label: 'Diet & nutrition' },
    { value: 'physio', label: 'Physiotherapy' },
    { value: 'blood',  label: 'Blood products' },
    { value: 'microb', label: 'Microbiology' },
    { value: 'path',   label: 'Pathology' },
    { value: 'social', label: 'Social services' },
  ];
  readonly templateOptions = [
    { value: 'post-op',       label: 'Post-operative monitoring' },
    { value: 'stroke-care',   label: 'Stroke care bundle' },
    { value: 'fall-prev',     label: 'Fall prevention protocol' },
    { value: 'wound-care',    label: 'Wound care standard' },
    { value: 'pain-mgmt',     label: 'Pain management protocol' },
    { value: 'cardiac-obs',   label: 'Cardiac observation' },
    { value: 'post-surg-nsg', label: 'Post-surgical nursing' },
  ];
  readonly urgencyChips = URGENCY_CHIPS;
  readonly defaultFreqOptions = DEFAULT_FREQ_OPTIONS;
  readonly freqChips = FREQ_CHIPS;
  readonly intervalUnitOptions = [
    { value: 'hours', label: 'hours' },
    { value: 'days',  label: 'days' },
    { value: 'weeks', label: 'weeks' },
  ];
  readonly endUnitOptions = [
    { value: 'until-cancelled', label: 'until cancelled' },
    { value: 'hours',  label: 'hours' },
    { value: 'days',   label: 'days' },
    { value: 'weeks',  label: 'weeks' },
    { value: 'months', label: 'months' },
  ];
  readonly respKinds = ['Person', 'Role', 'Unit'];
  readonly weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  readonly previewHours = ['00', '04', '08', '12', '16', '20'];
  readonly billingRegions = BILLING_REGIONS;
  readonly taskCatalogue = TASK_CATALOGUE;
  readonly onBehalfClinicians = ON_BEHALF_CLINICIANS;
  readonly roles = ROLES;
  readonly units = UNITS;
  readonly persons = PERSONS;

  // ── Advanced schedule computed ────────────────────────────────────────────
  advancedSummary = computed(() => {
    const freq = this.advFreq();
    const parts: string[] = [
      freq === 'Custom'
        ? `Every ${this.customIntervalN()} ${this.customIntervalUnit()}`
        : freq,
    ];
    const days = this.activeDays();
    if (days === 'weekdays') {
      parts.push('weekdays');
    } else if (days === 'specific') {
      const active = Object.entries(this.selectedDays()).filter(([, v]) => v).map(([k]) => k);
      if (active.length > 0 && active.length < 7) parts.push(active.join(' '));
    }
    const unit = this.advEndUnit();
    if (unit !== 'until-cancelled') parts.push(`${this.advEndNum()} ${unit}`);
    return parts.join(' · ');
  });

  startHint = computed(() => {
    const date = this.advStartDate();
    const time = this.advStartTime();
    if (!date) return 'Starts immediately';
    const startDt = new Date(`${date}T${time}`);
    if (startDt < new Date()) return '⚠ Start date is in the past';
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    if (date === today) return `First execution today at ${time}`;
    if (date === tomorrow) return `First execution tomorrow at ${time}`;
    return `First execution on ${startDt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} at ${time}`;
  });

  startHintIsWarn = computed(() => {
    const date = this.advStartDate();
    if (!date) return false;
    return new Date(`${date}T${this.advStartTime()}`) < new Date();
  });

  endHint = computed(() => {
    const unit = this.advEndUnit();
    if (unit === 'until-cancelled') return 'No end date — continues until manually stopped';
    const num = this.advEndNum();
    const base = new Date(this.advStartDate() || new Date().toISOString().split('T')[0]);
    if (unit === 'hours') base.setHours(base.getHours() + num);
    else if (unit === 'days') base.setDate(base.getDate() + num);
    else if (unit === 'weeks') base.setDate(base.getDate() + num * 7);
    else if (unit === 'months') base.setMonth(base.getMonth() + num);
    return `Ends on ${base.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  });

  daysSummary = computed(() => {
    const days = this.activeDays();
    if (days === 'all') return 'All days';
    if (days === 'weekdays') return 'Weekdays (Mon–Fri)';
    const active = Object.entries(this.selectedDays()).filter(([, v]) => v).map(([k]) => k);
    return active.length ? active.join(' · ') : 'No days selected';
  });

  previewDots = computed(() =>
    this.bubbleTimes().map(time => {
      const [h, m] = time.split(':').map(Number);
      return { left: ((h * 60 + m) / 1440) * 100, time };
    })
  );

  // Inherited defaults for tasks
  effectiveDefaultFreqLabel = computed(() => {
    const freq = this.defaultFrequency();
    if (freq === 'no-default') return '';
    if (freq === 'advanced') return this.advancedSummary();
    return freq;
  });

  catalogueMatches = computed(() => {
    const q = this.newTaskText().trim().toLowerCase();
    if (!q) return TASK_CATALOGUE;
    return TASK_CATALOGUE.filter(e =>
      e.name.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q)
    );
  });

  get canCreate(): boolean {
    const v = this.form.value;
    return !!(v.orderName?.trim()) && !!(v.responsibleValue?.trim());
  }

  get effectiveDefaultAssignee(): string {
    return this.form.value.responsibleValue ?? '';
  }

  // ── Task actions ──────────────────────────────────────────────────────────
  addTask(inputEl: HTMLInputElement): void {
    const text = this.newTaskText().trim();
    if (!text) return;
    const region = this.billingRegion();
    const match = TASK_CATALOGUE.find(e => e.name.toLowerCase() === text.toLowerCase());
    const billingEntry = match ? (match.billing[region] ?? null) : this.autoMatchBilling(text, region);
    const defaultAssignee = this.form.value.responsibleValue ?? '';
    const defaultFreq = this.effectiveDefaultFreqLabel();
    this.tasks.update(ts => [
      ...ts,
      {
        id: String(taskIdSeq++),
        name: text,
        catalogueDesc: match?.desc ?? '',
        descOverride: null,
        assigneeOverride: (match && match.role !== defaultAssignee) ? match.role : null,
        schedFreqOverride: (match && match.freq !== defaultFreq) ? match.freq : null,
        schedTimeOverride: null,
        billingCode: billingEntry?.code ?? null,
        billingStatus: billingEntry ? 'auto' : 'none',
        billingDuration: billingEntry?.duration ?? null,
        expanded: false,
      },
    ]);
    this.newTaskText.set('');
    this.showCatalogue.set(false);
    inputEl.focus();
  }

  addTaskFromCatalogue(entry: CatalogueEntry, inputEl: HTMLInputElement): void {
    const region = this.billingRegion();
    const billingEntry = entry.billing[region] ?? null;
    const defaultAssignee = this.form.value.responsibleValue ?? '';
    const defaultFreq = this.effectiveDefaultFreqLabel();
    this.tasks.update(ts => [
      ...ts,
      {
        id: String(taskIdSeq++),
        name: entry.name,
        catalogueDesc: entry.desc,
        descOverride: null,
        assigneeOverride: entry.role !== defaultAssignee ? entry.role : null,
        schedFreqOverride: entry.freq !== defaultFreq ? entry.freq : null,
        schedTimeOverride: null,
        billingCode: billingEntry?.code ?? null,
        billingStatus: (billingEntry ? 'auto' : 'none') as 'none' | 'auto' | 'confirmed',
        billingDuration: billingEntry?.duration ?? null,
        expanded: false,
      },
    ]);
    this.newTaskText.set('');
    this.showCatalogue.set(false);
    inputEl.focus();
  }

  private autoMatchBilling(text: string, region: string): { code: string; duration?: number } | null {
    const q = text.toLowerCase();
    const entry = TASK_CATALOGUE.find(e =>
      e.name.toLowerCase().includes(q) || q.includes(e.name.toLowerCase().split(' ')[0])
    );
    return entry ? (entry.billing[region] ?? null) : null;
  }

  deleteTask(index: number, event: MouseEvent): void {
    event.stopPropagation();
    this.tasks.update(ts => ts.filter((_, i) => i !== index));
  }

  toggleTask(taskId: string): void {
    this.tasks.update(ts =>
      ts.map(t =>
        t.id === taskId
          ? { ...t, expanded: !t.expanded }
          : { ...t, expanded: false }
      )
    );
  }

  // Description
  setTaskDesc(taskId: string, value: string): void {
    this.tasks.update(ts => ts.map(t => t.id === taskId ? { ...t, descOverride: value } : t));
  }

  resetTaskDesc(taskId: string): void {
    this.tasks.update(ts => ts.map(t => t.id === taskId ? { ...t, descOverride: null } : t));
  }

  // Assignee
  setTaskAssignee(taskId: string, assignee: string): void {
    this.tasks.update(ts => ts.map(t => t.id === taskId ? { ...t, assigneeOverride: assignee } : t));
  }

  resetTaskAssignee(taskId: string): void {
    this.tasks.update(ts => ts.map(t => t.id === taskId ? { ...t, assigneeOverride: null } : t));
  }

  // Schedule
  setTaskFreq(taskId: string, freq: string): void {
    this.tasks.update(ts => ts.map(t =>
      t.id === taskId
        ? { ...t, schedFreqOverride: freq, schedTimeOverride: t.schedTimeOverride ?? this.defaultTime() }
        : t
    ));
  }

  setTaskSchedTime(taskId: string, event: Event): void {
    const time = (event.target as HTMLInputElement).value;
    this.tasks.update(ts => ts.map(t => t.id === taskId ? { ...t, schedTimeOverride: time } : t));
  }

  resetTaskSched(taskId: string): void {
    this.tasks.update(ts => ts.map(t =>
      t.id === taskId ? { ...t, schedFreqOverride: null, schedTimeOverride: null } : t
    ));
  }

  // Billing
  setBillingQuery(taskId: string, query: string): void {
    this.billingQueryMap.update(m => ({ ...m, [taskId]: query }));
  }

  getBillingQuery(taskId: string): string {
    return this.billingQueryMap()[taskId] ?? '';
  }

  getBillingResults(taskId: string): Array<{ code: string; label: string; duration?: number }> {
    const q = (this.billingQueryMap()[taskId] ?? '').trim().toLowerCase();
    const all = BILLING_CODES[this.billingRegion()] ?? [];
    if (!q) return all.slice(0, 5);
    return all.filter(b => b.code.toLowerCase().includes(q) || b.label.toLowerCase().includes(q));
  }

  confirmBillingCode(taskId: string, code: string, duration?: number): void {
    this.tasks.update(ts => ts.map(t =>
      t.id === taskId
        ? { ...t, billingCode: code, billingStatus: 'confirmed', billingDuration: duration ?? null }
        : t
    ));
    this.billingQueryMap.update(m => ({ ...m, [taskId]: '' }));
  }

  clearBillingCode(taskId: string): void {
    this.tasks.update(ts => ts.map(t =>
      t.id === taskId
        ? { ...t, billingCode: null, billingStatus: 'none', billingDuration: null }
        : t
    ));
  }

  setTaskBillingDuration(taskId: string, dur: number): void {
    this.tasks.update(ts => ts.map(t => t.id === taskId ? { ...t, billingDuration: dur } : t));
  }

  changeBillingRegion(region: string): void {
    this.billingRegion.set(region);
    this.tasks.update(ts => ts.map(t => {
      const match = TASK_CATALOGUE.find(e => e.name === t.name);
      const billingEntry = match ? (match.billing[region] ?? null) : this.autoMatchBilling(t.name, region);
      return {
        ...t,
        billingCode: billingEntry?.code ?? null,
        billingStatus: (billingEntry ? 'auto' : 'none') as 'none' | 'auto' | 'confirmed',
        billingDuration: billingEntry?.duration ?? null,
      };
    }));
  }

  // Template helpers for task display
  taskEffectiveAssignee(task: TaskDraft): string {
    return task.assigneeOverride ?? this.effectiveDefaultAssignee;
  }

  taskAssigneeIsInherited(task: TaskDraft): boolean {
    return task.assigneeOverride === null;
  }

  taskEffectiveFreq(task: TaskDraft): string {
    return task.schedFreqOverride ?? this.effectiveDefaultFreqLabel();
  }

  taskSchedIsInherited(task: TaskDraft): boolean {
    return task.schedFreqOverride === null;
  }

  taskEffectiveDesc(task: TaskDraft): string {
    if (task.descOverride !== null) return task.descOverride;
    return this.form.value.clinicalIntent || task.catalogueDesc;
  }

  taskDescIsInherited(task: TaskDraft): boolean {
    return task.descOverride === null;
  }

  // ── Default schedule actions ───────────────────────────────────────────────
  setDefaultFrequency(freq: string): void {
    if (freq === 'advanced') {
      this.defaultFrequency.set('advanced');
      this.showAdvancedSchedule.set(true);
      return;
    }
    if (this.advancedConfigured()) {
      const ok = confirm('This will clear your advanced schedule settings. Continue?');
      if (!ok) return;
      this.advancedConfigured.set(false);
      this.showAdvancedSchedule.set(false);
    }
    this.defaultFrequency.set(freq);
    if (DEFAULT_BUBBLE_TIMES[freq]) {
      this.advFreq.set(freq);
      this.bubbleTimes.set([this.defaultTime()]);
    }
  }

  setDefaultTime(event: Event): void {
    const time = (event.target as HTMLInputElement).value;
    this.defaultTime.set(time);
    this.advStartTime.set(time);
    this.bubbleTimes.update(ts => ts.length ? [time, ...ts.slice(1)] : [time]);
  }

  setActiveDays(value: 'all' | 'weekdays' | 'specific'): void {
    this.activeDays.set(value);
  }

  toggleDay(day: string): void {
    const current = this.selectedDays();
    const activeCount = Object.values(current).filter(Boolean).length;
    if (current[day] && activeCount <= 1) return;
    this.selectedDays.update(d => ({ ...d, [day]: !d[day] }));
  }

  // ── Advanced schedule actions ────────────────────────────────────────────
  selectAdvFreq(key: string): void {
    this.advFreq.set(key);
    if (key === 'Custom') {
      // Keep existing bubble times; user configures them manually
      this.editingBubbleIdx.set(null);
      return;
    }
    const defaultTimes = DEFAULT_BUBBLE_TIMES[key] ?? ['08:00'];
    const startTime = this.advStartTime() || '08:00';
    const [sh, sm] = startTime.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const slots = defaultTimes.length;
    const interval = Math.round(1440 / slots);
    this.bubbleTimes.set(
      Array.from({ length: slots }, (_, i) => {
        const mins = (startMins + i * interval) % 1440;
        return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
      })
    );
    this.editingBubbleIdx.set(null);
  }

  updateBubbleTime(idx: number, time: string): void {
    if (!time) return;
    this.bubbleTimes.update(ts => { const next = [...ts]; next[idx] = time; return next; });
    if (idx === 0) { this.advStartTime.set(time); this.defaultTime.set(time); }
    this.editingBubbleIdx.set(null);
  }

  setAdvStartDate(date: string): void { this.advStartDate.set(date); }

  setAdvStartTime(time: string): void {
    this.advStartTime.set(time);
    this.defaultTime.set(time);
    this.bubbleTimes.update(ts => ts.length ? [time, ...ts.slice(1)] : [time]);
  }

  applyCustomInterval(): void {
    const n = this.customIntervalN();
    const unit = this.customIntervalUnit();
    const startTime = this.advStartTime() || '08:00';
    const [sh, sm] = startTime.split(':').map(Number);
    const startMins = sh * 60 + sm;
    let intervalMins: number;
    if (unit === 'hours') intervalMins = n * 60;
    else if (unit === 'days') intervalMins = n * 1440;
    else intervalMins = n * 7 * 1440;
    const slots = intervalMins > 0 && intervalMins < 1440
      ? Math.floor(1440 / intervalMins)
      : 1;
    this.bubbleTimes.set(
      Array.from({ length: Math.max(1, slots) }, (_, i) => {
        const mins = (startMins + i * intervalMins) % 1440;
        return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
      })
    );
    this.editingBubbleIdx.set(null);
  }

  addCustomBubble(): void {
    this.bubbleTimes.update(ts => [...ts, '08:00']);
    this.editingBubbleIdx.set(this.bubbleTimes().length - 1);
  }

  removeCustomBubble(idx: number): void {
    if (this.bubbleTimes().length <= 1) return;
    this.bubbleTimes.update(ts => ts.filter((_, i) => i !== idx));
  }

  toggleAdvancedSchedule(): void {
    if (this.showAdvancedSchedule()) {
      this.closeAdvancedSchedule();
    } else {
      this.showAdvancedSchedule.set(true);
      const freq = this.defaultFrequency();
      if (!this.advancedConfigured() && DEFAULT_BUBBLE_TIMES[freq]) {
        this.advFreq.set(freq);
        this.bubbleTimes.set([...DEFAULT_BUBBLE_TIMES[freq]]);
      }
    }
  }

  closeAdvancedSchedule(): void {
    this.showAdvancedSchedule.set(false);
    this.advancedConfigured.set(true);
    this.defaultFrequency.set('advanced');
    this.editingBubbleIdx.set(null);
  }

  isTomorrowWeekday(): boolean {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dow = d.getDay();
    return dow >= 1 && dow <= 5;
  }

  // ── Default Responsible actions ──────────────────────────────────────────
  switchResponsibleKind(kind: string): void {
    this.form.patchValue({
      responsibleKind: kind,
      responsibleValue: '',
      responsiblePersonWithin: '',
    });
  }

  // ── Footer actions ────────────────────────────────────────────────────────
  saveAsTemplate(): void {
    this.toastService.show({ text: 'Order saved as template', type: 'success' });
  }

  get modalTitle(): string { return this.editMode ? 'Edit order' : 'Create order'; }
  get submitLabel(): string { return this.editMode ? 'Update order' : 'Create order'; }

  createOrder(): void {
    if (!this.canCreate) return;
    const v = this.form.getRawValue();
    const result: CreatedOrder = {
      type: v.type ?? 'General',
      name: v.orderName ?? '',
      urgency: this.urgency(),
      clinicalIntent: v.clinicalIntent ?? '',
      tasks: this.tasks(),
      responsible: {
        kind: (v.responsibleKind?.toLowerCase() ?? 'role') as 'person' | 'role' | 'unit',
        value: v.responsibleValue ?? '',
      },
      createdBy: 'Robert Johan Jutukainen',
      onBehalfOf: this.onBehalfOf()?.name ?? '',
    };
    this.activeModal.close(result);
  }
}
