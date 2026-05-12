// orders.service.ts
// Single source of truth for all order/task data in the prototype.
// Components that display orders, tasks or the schedule read from this service.
// Creating a new order (via CreateOrderModal) calls addOrder() which updates all
// relevant signals so every widget/view refreshes automatically.
import { Injectable, signal } from '@angular/core';
import type { CreatedOrder } from './create-order-modal/create-order-modal';

// ── Dashboard widget interfaces ─────────────────────────────────────────────
export interface DashOrder {
  patient: string;
  pid: string;
  orderName: string;
  tasksStatus: string;
  assignee: string;
  status: 'new' | 'in-progress' | 'completed' | 'pending';
  severity?: 'critical';
}

export interface DashTask {
  patient: string;
  pid: string;
  time: string;
  taskName: string;
  status: 'new' | 'in-progress' | 'pending' | 'completed';
  severity?: 'critical';
  unit?: string;
  assignedBy?: string;
}

// ── Care Actions interfaces (moved here to avoid circular imports) ──────────
export interface ScheduleTask {
  id: string;
  patient: string;
  pid: string;
  task: string;
  source: string;
  hour: number;
  minute: number;
  duration: number;
  status: 'planned' | 'completed' | 'not-performed' | 'overdue';
  severity?: 'critical';
  ifNeeded?: boolean;
}

export interface SchedulePatient {
  name: string;
  pid: string;
  hasIfNeeded: boolean;
  severity?: 'critical';
  unit?: string;                 // e.g. '2102Y'
  hasOverdueOtherDays?: boolean; // patient has overdue tasks on dates ≠ today
}

export interface TaskRow {
  assigned: string;
  patient: string;
  pid: string;
  severity?: 'critical';
  task: string;
  source: string;
  sourceLabel: string;
  execution: string;
  status: 'new' | 'in-progress' | 'pending' | 'completed' | 'not-performed' | 'deferred';
  unit: string;
  nurse: string;
  assignedBy: string;
  comment?: string;
  billingCode?: string;
  billingDuration?: number;
  timeSpent?: number;
  occurrences?: TaskOccurrence[];
}

export interface TaskOccurrence {
  scheduledAt: string;           // e.g. "11.05.2026 08:00"
  status: 'planned' | 'completed' | 'not-performed' | 'deferred';
  executor?: string;
  timeSpent?: number;
  comment?: string;
}

export interface OrderRow {
  id: string;           // unique key for detail lookup
  created: string;
  patient: string;
  pid: string;
  severity?: 'critical';
  orderType: string;
  orderName: string;
  status: 'new' | 'in-progress' | 'completed' | 'pending' | 'cancelled';
  tasks: string;
  deadline: string;
  unit: string;
  assignedTo: string;
  createdBy: string;
}

// ── Order detail panel model ─────────────────────────────────────────────────
export interface OrderDetailTask {
  name: string;
  freq: string;                                    // e.g. 'Daily', 'If needed', 'Every 4h', 'Once'
  schedTimes?: string[];                           // e.g. ['08:00', '20:00'] — times shown in panel
  status: 'planned' | 'completed' | 'overdue' | 'not-performed' | 'deferred';
  assignee?: string;
  comment?: string;
  billingCode?: string;                            // e.g. 'AL.10.10' — from catalogue
  billingDuration?: number;                        // LEP minutes (Switzerland)
  timeSpent?: number;                              // minutes actually spent (recorded by executor)
}

export interface OrderDetail {
  id: string;
  createdAt: string;                               // e.g. '20.02.2024  11:35'
  createdBy: string;
  onBehalfOf?: string;
  urgency: string;                                 // Normal | High | Critical | Immediate
  clinicalIntent: string;
  responsibleKind: 'Person' | 'Role' | 'Unit';
  responsibleValue: string;
  tasks: OrderDetailTask[];
  approvalStatus: 'draft' | 'unsigned' | 'approved';
}

// ── Baseline mock data (previously inlined in each component) ───────────────

const INITIAL_DASH_ORDERS: DashOrder[] = [
  { patient: 'Anna Müller',    pid: '123455-9001', orderName: 'Blood Draw',                  tasksStatus: '2/3 completed', assignee: 'Sonja Weber',      status: 'in-progress', severity: 'critical' },
  { patient: 'Anna Müller',    pid: '123455-9001', orderName: 'Administer Amoxicillin',       tasksStatus: '0/2 completed', assignee: 'Sonja Weber',      status: 'new',         severity: 'critical' },
  { patient: 'Markus Schmidt', pid: '123456-9002', orderName: 'Administer Amoxicillin 500mg', tasksStatus: '1/3 completed', assignee: 'Julia Fischer',    status: 'in-progress', severity: 'critical' },
  { patient: 'Laura Klein',    pid: '123457-9003', orderName: 'Wound Dressing Change',        tasksStatus: '1/1 completed', assignee: 'Peter Schneider',  status: 'completed' },
  { patient: 'Felix Bauer',    pid: '123458-9004', orderName: 'Compression Stockings',        tasksStatus: '0/1 completed', assignee: 'Miriam Hoffmann',  status: 'pending' },
  { patient: 'Sophie Lange',   pid: '123459-9005', orderName: 'Physiotherapy Session',        tasksStatus: '1/2 completed', assignee: 'Thomas Berger',    status: 'in-progress' },
  { patient: 'Klaus Mayer',    pid: '123460-9006', orderName: 'Echocardiogram',               tasksStatus: '0/1 completed', assignee: 'Sonja Weber',      status: 'new' },
  { patient: 'Eva Richter',    pid: '123461-9007', orderName: 'CT Head Scan',                 tasksStatus: '1/1 completed', assignee: 'Julia Fischer',    status: 'completed' },
  { patient: 'Hans Vogel',     pid: '123462-9008', orderName: 'Bladder Catheterisation',      tasksStatus: '0/2 completed', assignee: 'Miriam Hoffmann',  status: 'new' },
  { patient: 'Ingrid Braun',   pid: '123463-9009', orderName: 'Nebuliser Treatment',          tasksStatus: '1/3 completed', assignee: 'Thomas Berger',    status: 'in-progress' },
];

const INITIAL_DASH_TASKS: DashTask[] = [
  { patient: 'Anna Müller',    pid: '123455-9001', time: '08:00', taskName: 'Morning Medication',        status: 'completed',   severity: 'critical', unit: '2102Y', assignedBy: 'Dr. Erik Lund'       },
  { patient: 'Anna Müller',    pid: '123455-9001', time: '13:30', taskName: 'Give Medication',            status: 'new',         severity: 'critical', unit: '2102Y', assignedBy: 'Dr. Erik Lund'       },
  { patient: 'Markus Schmidt', pid: '123456-9002', time: '10:00', taskName: 'Administer Injection',       status: 'new',         severity: 'critical', unit: '3101Y', assignedBy: 'Dr. Anna Becker'     },
  { patient: 'Laura Klein',    pid: '123457-9003', time: '08:30', taskName: 'Blood Pressure Check',       status: 'completed',                         unit: '2104Y', assignedBy: 'Dr. Hans Meyer'      },
  { patient: 'Laura Klein',    pid: '123457-9003', time: '12:00', taskName: 'Monitor Vital Signs',        status: 'in-progress',                       unit: '2104Y', assignedBy: 'Dr. Hans Meyer'      },
  { patient: 'Felix Bauer',    pid: '123458-9004', time: '12:00', taskName: 'Change Dressings',           status: 'in-progress',                       unit: '2105Y', assignedBy: 'Dr. Lisa Krug'       },
  { patient: 'Sophie Lange',   pid: '123459-9005', time: '14:00', taskName: 'Physiotherapy Exercises',    status: 'new',                               unit: '3101Y', assignedBy: 'Dr. Paul Müller'     },
  { patient: 'Klaus Mayer',    pid: '123460-9006', time: '15:00', taskName: 'Blood Pressure Check',       status: 'new',                               unit: '2102Y', assignedBy: 'Nurse Sonja Weber'   },
  { patient: 'Hans Vogel',     pid: '123462-9008', time: '13:30', taskName: 'Catheter Flush',             status: 'pending',                           unit: '2103Y', assignedBy: 'Nurse Julia Fischer' },
  { patient: 'Ingrid Braun',   pid: '123463-9009', time: '16:00', taskName: 'Nebuliser Treatment',        status: 'new',                               unit: '4203B', assignedBy: 'Dr. Karl Schmidt'    },
];

const INITIAL_CA_ORDERS: OrderRow[] = [
  { id: 'o1',  created: '20.2.2024 11:35', patient: 'Anna Müller',    pid: '123455-9001', severity: 'critical', orderType: 'Ward order',     orderName: 'Post-op monitoring',        status: 'new',         tasks: '0/2',  deadline: '28.2.2024', unit: '2102Y', assignedTo: 'Dr. Sonja Weber',           createdBy: 'Dr. Erik Lund'        },
  { id: 'o2',  created: '20.2.2024 11:35', patient: 'Lars Hansen',    pid: '123455-9001', severity: 'critical', orderType: 'Referral order', orderName: 'Cardiology referral',       status: 'in-progress', tasks: '2/4',  deadline: '01.3.2024', unit: '2102Y', assignedTo: 'Jonas Berg',                createdBy: 'Nurse Maria Nilsson'  },
  { id: 'o3',  created: '20.2.2024 11:35', patient: 'Emilia Rossi',   pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Blood work',                status: 'new',         tasks: '0/1',  deadline: '02.3.2024', unit: '3101Y', assignedTo: 'Karin Virtanen',            createdBy: 'Dr. Lukas Schneider'  },
  { id: 'o4',  created: '20.2.2024 11:35', patient: 'Annika Müller',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Rehabilitation plan',       status: 'in-progress', tasks: '2/5',  deadline: '05.3.2024', unit: '2102Y', assignedTo: 'Kingston-Kupiainen Maria', createdBy: 'Dr. Petra Novak'      },
  { id: 'o5',  created: '20.2.2024 11:35', patient: 'Lea Fischer',    pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Orthopedic follow-up',      status: 'in-progress', tasks: '1/2',  deadline: '03.3.2024', unit: '4203B', assignedTo: 'Dr. Markus Keller',         createdBy: 'Nurse Hanna Koskinen' },
  { id: 'o6',  created: '20.2.2024 11:35', patient: 'Mikkel Jensen',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Wound care protocol',       status: 'in-progress', tasks: '2/5',  deadline: '04.3.2024', unit: '3101Y', assignedTo: 'Daniel Sørensen',           createdBy: 'Dr. Elena Petrova'    },
  { id: 'o7',  created: '20.2.2024 11:35', patient: 'Sonja Lindberg', pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Medication review',         status: 'new',         tasks: '0/3',  deadline: '06.3.2024', unit: '1104A', assignedTo: 'Dr. Anne Weber',             createdBy: 'Dr. Thomas Bauer'     },
  { id: 'o8',  created: '20.2.2024 11:35', patient: 'Matteo Bianchi', pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Neurology referral',        status: 'in-progress', tasks: '4/6',  deadline: '07.3.2024', unit: '2102Y', assignedTo: 'Mika Laine',                createdBy: 'Nurse Ingrid Dahl'    },
  { id: 'o9',  created: '20.2.2024 11:35', patient: 'Nora Johansson', pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Discharge planning',        status: 'new',         tasks: '0/2',  deadline: '08.3.2024', unit: '4203B', assignedTo: 'Laura Nieminen',            createdBy: 'Dr. Karl Hoffmann'    },
  { id: 'o10', created: '20.2.2024 11:35', patient: 'Daniel Schmidt', pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Pain management plan',      status: 'in-progress', tasks: '1/4',  deadline: '09.3.2024', unit: '3101Y', assignedTo: 'Sanne Lindholm',            createdBy: 'Dr. Eva Lundqvist'    },
  { id: 'o11', created: '20.2.2024 11:35', patient: 'Klara Svensson', pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Post-discharge check',      status: 'completed',   tasks: '2/2',  deadline: '10.3.2024', unit: '2102Y', assignedTo: 'Jonas Aaltonen',            createdBy: 'Nurse Lena Weber'     },
  { id: 'o12', created: '20.2.2024 11:35', patient: 'Oliver Wagner',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Fluid balance monitoring',  status: 'in-progress', tasks: '2/3',  deadline: '11.3.2024', unit: '1104A', assignedTo: 'Dr. Daniel Novak',          createdBy: 'Dr. Antti Korhonen'   },
  { id: 'o13', created: '20.2.2024 11:35', patient: 'Elisa Conti',    pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Physiotherapy referral',    status: 'in-progress', tasks: '1/2',  deadline: '12.3.2024', unit: '4203B', assignedTo: 'Anna Bergström',            createdBy: 'Dr. Martin Keller'    },
  { id: 'o14', created: '20.2.2024 11:35', patient: 'Hendrik Olsen',  pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Vital signs protocol',      status: 'pending',     tasks: '1/5',  deadline: '13.3.2024', unit: '2102Y', assignedTo: 'Erik Schneider',            createdBy: 'Nurse Sara Niemi'     },
  { id: 'o15', created: '20.2.2024 11:35', patient: 'Mia Becker',     pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'Lab results follow-up',     status: 'cancelled',   tasks: '2/5',  deadline: '14.3.2024', unit: '3101Y', assignedTo: 'Stefan Meier',              createdBy: 'Dr. Lukas Bergmann'   },
  { id: 'o16', created: '20.2.2024 11:35', patient: 'Tobias Eriksen', pid: '123455-9001',                       orderType: 'Referral order', orderName: 'Endocrinology referral',    status: 'completed',   tasks: '2/2',  deadline: '15.3.2024', unit: '1104A', assignedTo: 'Petra Lind',                createdBy: 'Dr. Hanna Weber'      },
  { id: 'o17', created: '20.2.2024 11:35', patient: 'Clara Hoffmann', pid: '123455-9001',                       orderType: 'Ward order',     orderName: 'Nutrition assessment',      status: 'completed',   tasks: '3/3',  deadline: '16.3.2024', unit: '2102Y', assignedTo: 'Elena Virtanen',            createdBy: 'Nurse Elin Saarinen'  },
  { id: 'o18', created: '20.2.2024 11:35', patient: 'Laura Petersen', pid: '123455-9001',                       orderType: 'Phone order',    orderName: 'GP handover summary',       status: 'completed',   tasks: '1/1',  deadline: '17.3.2024', unit: '3101Y', assignedTo: 'Anna Novak',                createdBy: 'Dr. Matteo Ricci'     },
];

// ── Order detail mocks (keyed by order id) ───────────────────────────────────
// ASSUMPTION: Detail data is mocked per order; real implementation would fetch from API.
const ORDER_DETAIL_MAP: Record<string, OrderDetail> = {
  o1: {
    id: 'o1', createdAt: '20.02.2024  11:35', createdBy: 'Dr. Erik Lund',
    urgency: 'Critical', approvalStatus: 'unsigned',
    clinicalIntent: 'Patient recovering from abdominal surgery. Monitor vitals and pain levels every 4 hours. Ensure IV line is patent.',
    responsibleKind: 'Person', responsibleValue: 'Dr. Sonja Weber',
    tasks: [
      { name: 'Measure vital signs (BP, HR, RR, Temp, SpO₂)', freq: 'Every 4h',  schedTimes: ['06:00','10:00','14:00','18:00','22:00'], status: 'planned',    assignee: 'Nurse Sonja Weber'   },
      { name: 'Administer prescribed analgesics (e.g. paracetamol IV)', freq: 'If needed', schedTimes: [],                                    status: 'planned',    assignee: 'Nurse Sonja Weber'   },
    ],
  },
  o2: {
    id: 'o2', createdAt: '20.02.2024  11:35', createdBy: 'Nurse Maria Nilsson',
    urgency: 'High', approvalStatus: 'approved',
    clinicalIntent: 'Patient referred to cardiology for evaluation of persistent chest pain and arrhythmia. Holter monitor in place.',
    responsibleKind: 'Person', responsibleValue: 'Jonas Berg',
    tasks: [
      { name: 'ECG 12-lead recording',                                  freq: '2× daily',  schedTimes: ['08:00','20:00'], status: 'completed',  assignee: 'Jonas Berg',         billingCode: 'AL.10.10', billingDuration: 15  },
      { name: 'Administer prescribed antibiotics (e.g. IV cefuroxime)', freq: 'If needed', schedTimes: [],               status: 'completed',  assignee: 'Jonas Berg',         billingCode: 'MD.30.05', billingDuration: 10  },
      { name: 'Administer oxygen therapy to maintain SpO₂ > 92 %',      freq: 'Every 4h',  schedTimes: ['06:00','10:00','14:00','18:00','22:00'], status: 'planned', assignee: 'Nurse Ingrid Dahl'  },
      { name: 'Collect blood samples (CRP, leukocytes, blood cultures)', freq: '2× daily',  schedTimes: ['07:00','19:00'], status: 'planned',   assignee: 'Lab technician'      },
    ],
  },
  o4: {
    id: 'o4', createdAt: '20.02.2024  11:35', createdBy: 'Dr. Petra Novak',
    urgency: 'Normal', approvalStatus: 'unsigned',
    clinicalIntent: 'Rehabilitation programme following left hip fracture fixation. Patient mobilising with walking frame.',
    responsibleKind: 'Person', responsibleValue: 'Kingston-Kupiainen Maria',
    tasks: [
      { name: 'Physiotherapy session — gait training',    freq: 'Daily',     schedTimes: ['10:00'],        status: 'completed',  assignee: 'Physiotherapist Tomas', billingCode: 'PT.20.15', billingDuration: 45 },
      { name: 'Occupational therapy assessment',          freq: 'Once',      schedTimes: ['14:00'],        status: 'completed',  assignee: 'OT Sara Lund',          billingCode: 'OT.10.05', billingDuration: 60 },
      { name: 'Pain assessment NRS scale',                freq: '3× daily',  schedTimes: ['08:00','14:00','20:00'], status: 'planned', assignee: 'Kingston-Kupiainen Maria' },
      { name: 'Anti-thrombotic stockings application',    freq: 'Daily',     schedTimes: ['07:00'],        status: 'planned',    assignee: 'Kingston-Kupiainen Maria' },
      { name: 'Wound inspection and dressing change',     freq: 'If needed', schedTimes: [],               status: 'planned',    assignee: 'Kingston-Kupiainen Maria' },
    ],
  },
  o6: {
    id: 'o6', createdAt: '20.02.2024  11:35', createdBy: 'Dr. Elena Petrova',
    urgency: 'Normal', approvalStatus: 'draft',
    clinicalIntent: 'Patient with venous leg ulcer showing signs of secondary infection. Wound bed preparation ongoing.',
    responsibleKind: 'Person', responsibleValue: 'Daniel Sørensen',
    tasks: [
      { name: 'Wound cleansing and dressing change',                freq: 'Daily',     schedTimes: ['09:00'],        status: 'completed',  assignee: 'Daniel Sørensen',       billingCode: 'NU.15.10', billingDuration: 20 },
      { name: 'Swab culture — wound bed',                           freq: 'Once',      schedTimes: ['09:00'],        status: 'completed',  assignee: 'Lab technician',        billingCode: 'LA.05.01', billingDuration: 10 },
      { name: 'Compression therapy application',                    freq: 'Daily',     schedTimes: ['08:00'],        status: 'planned',    assignee: 'Daniel Sørensen'       },
      { name: 'Administer oral antibiotics per culture result',     freq: 'Daily',     schedTimes: ['08:00','20:00'],status: 'planned',    assignee: 'Daniel Sørensen'       },
      { name: 'Document wound size and appearance (photo)',         freq: 'If needed', schedTimes: [],               status: 'planned',    assignee: 'Daniel Sørensen'       },
    ],
  },
  o8: {
    id: 'o8', createdAt: '20.02.2024  11:35', createdBy: 'Nurse Ingrid Dahl',
    urgency: 'High', approvalStatus: 'approved',
    clinicalIntent: 'Patient referred for neurological evaluation. MRI head scheduled. Neurological observations every 2 hours.',
    responsibleKind: 'Person', responsibleValue: 'Mika Laine',
    tasks: [
      { name: 'Neurological assessment (GCS, pupils, limb strength)', freq: '4× daily',  schedTimes: ['06:00','12:00','18:00','00:00'], status: 'completed', assignee: 'Mika Laine'           },
      { name: 'Administer IV fluids and antiemetics',                  freq: 'If needed', schedTimes: [],               status: 'completed',  assignee: 'Mika Laine'           },
      { name: 'Document headache intensity (NRS)',                     freq: '3× daily',  schedTimes: ['08:00','14:00','20:00'], status: 'completed', assignee: 'Nurse Ingrid Dahl'   },
      { name: 'Collect blood — FBC, coagulation screen',               freq: '2× daily',  schedTimes: ['07:00','19:00'], status: 'completed',  assignee: 'Lab technician'       },
      { name: 'Administer prescribed analgesics',                      freq: 'If needed', schedTimes: [],               status: 'planned',    assignee: 'Mika Laine'           },
      { name: 'Prepare patient for MRI head',                          freq: 'Once',      schedTimes: ['13:00'],        status: 'planned',    assignee: 'Radiographer Anna'    },
    ],
  },
};

// Fallback detail for orders not in the map (including newly created ones before addOrder stores them)
function buildFallbackDetail(order: OrderRow): OrderDetail {
  return {
    id: order.id,
    createdAt: order.created,
    createdBy: order.createdBy,
    urgency: 'Normal',
    clinicalIntent: '',
    responsibleKind: 'Person',
    responsibleValue: order.assignedTo,
    approvalStatus: order.status === 'completed' ? 'approved' : 'unsigned',
    tasks: [],
  };
}

const INITIAL_CA_TASK_ROWS: TaskRow[] = [
  {
    assigned: '20.2.2024 11:35', patient: 'Anna Müller', pid: '123455-9001', severity: 'critical',
    task: 'Prepare Medication', source: 'order', sourceLabel: 'Order 213',
    execution: 'Every other day at 13:30', status: 'new', unit: '2102Y',
    nurse: 'Sonja Weber', assignedBy: 'Dr. Erik Lund',
    occurrences: [
      { scheduledAt: '09.05.2026 13:30', status: 'completed', executor: 'Sonja Weber', timeSpent: 15 },
      { scheduledAt: '11.05.2026 13:30', status: 'planned',   executor: 'Sonja Weber' },
      { scheduledAt: '13.05.2026 13:30', status: 'planned' },
    ],
  },
  {
    assigned: '20.2.2024 11:35', patient: 'Anna Müller', pid: '123455-9001', severity: 'critical',
    task: 'Give Medication', source: 'plan', sourceLabel: 'Care Plan',
    execution: 'Every other day at 13:30', status: 'new', unit: '2102Y',
    nurse: 'Sonja Weber', assignedBy: 'Dr. Erik Lund',
    occurrences: [
      { scheduledAt: '09.05.2026 13:30', status: 'completed', executor: 'Sonja Weber', timeSpent: 10 },
      { scheduledAt: '11.05.2026 13:30', status: 'planned',   executor: 'Sonja Weber' },
      { scheduledAt: '13.05.2026 13:30', status: 'planned' },
    ],
  },
  {
    assigned: '21.2.2024 09:00', patient: 'Markus Schmidt', pid: '123456-9002', severity: 'critical',
    task: 'Administer Injection', source: 'nursing', sourceLabel: 'Nursing task',
    execution: 'Daily at 10:00', status: 'pending', unit: '2103Y',
    nurse: 'Julia Fischer', assignedBy: 'Dr. Anna Becker',
    occurrences: [
      { scheduledAt: '09.05.2026 10:00', status: 'completed',     executor: 'Julia Fischer', timeSpent: 12 },
      { scheduledAt: '10.05.2026 10:00', status: 'not-performed', executor: 'Julia Fischer', comment: 'Patient refused injection, notified Dr. Becker.' },
      { scheduledAt: '11.05.2026 10:00', status: 'planned',       executor: 'Julia Fischer' },
      { scheduledAt: '12.05.2026 10:00', status: 'planned' },
    ],
  },
  {
    assigned: '20.2.2024 11:35', patient: 'Anna Müller', pid: '123455-9001',
    task: 'Prepare Medication', source: 'nursing', sourceLabel: 'Nursing task',
    execution: 'Every other day at 13:30', status: 'in-progress', unit: '2102Y',
    nurse: 'Sonja Weber', assignedBy: 'Dr. Erik Lund',
    occurrences: [
      { scheduledAt: '09.05.2026 13:30', status: 'completed', executor: 'Sonja Weber', timeSpent: 15 },
      { scheduledAt: '11.05.2026 13:30', status: 'planned',   executor: 'Sonja Weber' },
    ],
  },
  {
    assigned: '23.2.2024 14:30', patient: 'Felix Bauer', pid: '123458-9004',
    task: 'Change Dressings', source: 'nursing', sourceLabel: 'Nursing task',
    execution: 'Every four hours', status: 'in-progress', unit: '2105Y',
    nurse: 'Miriam Hoffmann', assignedBy: 'Dr. Lisa Krug',
    occurrences: [
      { scheduledAt: '11.05.2026 06:00', status: 'completed', executor: 'Miriam Hoffmann', timeSpent: 20 },
      { scheduledAt: '11.05.2026 10:00', status: 'completed', executor: 'Miriam Hoffmann', timeSpent: 18 },
      { scheduledAt: '11.05.2026 14:00', status: 'planned',   executor: 'Miriam Hoffmann' },
      { scheduledAt: '11.05.2026 18:00', status: 'planned' },
    ],
  },
  {
    assigned: '22.2.2024 08:15', patient: 'Laura Klein', pid: '123457-9003',
    task: 'Monitor Vital Signs', source: 'nursing', sourceLabel: 'Nursing task',
    execution: 'Every four hours', status: 'in-progress', unit: '2104Y',
    nurse: 'Peter Schneider', assignedBy: 'Dr. Hans Meyer',
    occurrences: [
      { scheduledAt: '11.05.2026 06:00', status: 'completed', executor: 'Peter Schneider', timeSpent: 8 },
      { scheduledAt: '11.05.2026 10:00', status: 'completed', executor: 'Peter Schneider', timeSpent: 7 },
      { scheduledAt: '11.05.2026 14:00', status: 'planned' },
      { scheduledAt: '11.05.2026 18:00', status: 'planned' },
      { scheduledAt: '11.05.2026 22:00', status: 'planned' },
    ],
  },
];

const INITIAL_SCHED_PATIENTS: SchedulePatient[] = [
  // Unit 2102Y
  { name: 'Anna Müller',    pid: '123455-9001', hasIfNeeded: true,  severity: 'critical', unit: '2102Y' },
  { name: 'Lars Hansen',    pid: '123456-9002', hasIfNeeded: false, severity: 'critical', unit: '2102Y', hasOverdueOtherDays: true },
  { name: 'Annika Müller',  pid: '123457-9003', hasIfNeeded: true,  unit: '2102Y' },
  // Unit 3101Y
  { name: 'Matteo Bianchi', pid: '123458-9004', hasIfNeeded: false, unit: '3101Y' },
  { name: 'Klara Svensson', pid: '123459-9005', hasIfNeeded: false, unit: '3101Y' },
  // Unit 4203B
  { name: 'Clara Hoffmann', pid: '123460-9006', hasIfNeeded: false, unit: '4203B', hasOverdueOtherDays: true },
];

const INITIAL_SCHED_TASKS: ScheduleTask[] = [
  // Anna Müller (critical)
  { id: 's1',  patient: 'Anna Müller',    pid: '123455-9001', task: 'Morning Medication',     source: 'Order 213',    hour: 7,  minute: 0,  duration: 20, status: 'completed',     severity: 'critical' },
  { id: 's2',  patient: 'Anna Müller',    pid: '123455-9001', task: 'Blood Pressure Check',   source: 'Care Plan',    hour: 10, minute: 0,  duration: 15, status: 'completed',     severity: 'critical' },
  { id: 's3',  patient: 'Anna Müller',    pid: '123455-9001', task: 'IV Antibiotics',         source: 'Order 213',    hour: 14, minute: 0,  duration: 30, status: 'planned',       severity: 'critical' },
  { id: 's4',  patient: 'Anna Müller',    pid: '123455-9001', task: 'Evening Medication',     source: 'Order 213',    hour: 19, minute: 0,  duration: 20, status: 'planned',       severity: 'critical' },
  { id: 's5',  patient: 'Anna Müller',    pid: '123455-9001', task: 'Pain Medication (PRN)',  source: 'Order 215',    hour: 0,  minute: 0,  duration: 15, status: 'planned',       severity: 'critical', ifNeeded: true },
  // Lars Hansen (critical)
  { id: 's6',  patient: 'Lars Hansen',    pid: '123456-9002', task: 'Administer Injection',   source: 'Order 214',    hour: 8,  minute: 0,  duration: 15, status: 'overdue',       severity: 'critical' },
  { id: 's7',  patient: 'Lars Hansen',    pid: '123456-9002', task: 'Wound Dressing',         source: 'Nursing task', hour: 12, minute: 0,  duration: 25, status: 'not-performed', severity: 'critical' },
  { id: 's8',  patient: 'Lars Hansen',    pid: '123456-9002', task: 'Observation Round',      source: 'Care Plan',    hour: 16, minute: 0,  duration: 20, status: 'planned',       severity: 'critical' },
  { id: 's9',  patient: 'Lars Hansen',    pid: '123456-9002', task: 'Night Medication',       source: 'Order 214',    hour: 21, minute: 0,  duration: 15, status: 'planned',       severity: 'critical' },
  // Annika Müller
  { id: 's10', patient: 'Annika Müller',  pid: '123457-9003', task: 'Morning Care',           source: 'Nursing task', hour: 7,  minute: 30, duration: 30, status: 'completed' },
  { id: 's11', patient: 'Annika Müller',  pid: '123457-9003', task: 'Physiotherapy',          source: 'Order 217',    hour: 11, minute: 0,  duration: 45, status: 'completed' },
  { id: 's12', patient: 'Annika Müller',  pid: '123457-9003', task: 'Afternoon Medication',   source: 'Order 217',    hour: 15, minute: 0,  duration: 20, status: 'planned'   },
  { id: 's13', patient: 'Annika Müller',  pid: '123457-9003', task: 'Anti-nausea (PRN)',      source: 'Order 218',    hour: 0,  minute: 0,  duration: 10, status: 'planned',   ifNeeded: true },
  // Matteo Bianchi
  { id: 's14', patient: 'Matteo Bianchi', pid: '123458-9004', task: 'Blood Test',             source: 'Order 219',    hour: 9,  minute: 0,  duration: 20, status: 'completed' },
  { id: 's15', patient: 'Matteo Bianchi', pid: '123458-9004', task: 'Doctor Round',           source: 'Care Plan',    hour: 11, minute: 30, duration: 30, status: 'completed' },
  { id: 's16', patient: 'Matteo Bianchi', pid: '123458-9004', task: 'IV Fluids',              source: 'Order 219',    hour: 14, minute: 30, duration: 60, status: 'planned'   },
  { id: 's17', patient: 'Matteo Bianchi', pid: '123458-9004', task: 'Evening Observation',    source: 'Nursing task', hour: 18, minute: 0,  duration: 20, status: 'planned'   },
  // Klara Svensson
  { id: 's18', patient: 'Klara Svensson', pid: '123459-9005', task: 'Morning Round',          source: 'Care Plan',    hour: 8,  minute: 30, duration: 20, status: 'completed' },
  { id: 's19', patient: 'Klara Svensson', pid: '123459-9005', task: 'Discharge Prep',         source: 'Order 220',    hour: 13, minute: 0,  duration: 45, status: 'planned'   },
  { id: 's20', patient: 'Klara Svensson', pid: '123459-9005', task: 'Final Medication Check', source: 'Order 220',    hour: 17, minute: 0,  duration: 15, status: 'planned'   },
  // Clara Hoffmann
  { id: 's21', patient: 'Clara Hoffmann', pid: '123460-9006', task: 'Post-op Check',          source: 'Order 221',    hour: 6,  minute: 30, duration: 20, status: 'completed' },
  { id: 's22', patient: 'Clara Hoffmann', pid: '123460-9006', task: 'Pain Assessment',        source: 'Nursing task', hour: 10, minute: 30, duration: 15, status: 'overdue'   },
  { id: 's23', patient: 'Clara Hoffmann', pid: '123460-9006', task: 'Rehab Exercise',         source: 'Order 221',    hour: 14, minute: 0,  duration: 40, status: 'planned'   },
  { id: 's24', patient: 'Clara Hoffmann', pid: '123460-9006', task: 'Evening Observation',    source: 'Care Plan',    hour: 20, minute: 0,  duration: 20, status: 'planned'   },
];

// ── Service ─────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class OrdersService {
  // Dashboard widgets
  readonly dashOrders      = signal<DashOrder[]>([...INITIAL_DASH_ORDERS]);
  readonly dashTasks       = signal<DashTask[]>([...INITIAL_DASH_TASKS]);
  // Care Actions
  readonly caOrders        = signal<OrderRow[]>([...INITIAL_CA_ORDERS]);
  readonly caTaskRows      = signal<TaskRow[]>([...INITIAL_CA_TASK_ROWS]);
  readonly caSchedPatients = signal<SchedulePatient[]>([...INITIAL_SCHED_PATIENTS]);
  readonly caSchedTasks    = signal<ScheduleTask[]>([...INITIAL_SCHED_TASKS]);

  // Runtime detail storage for orders created during the session
  private _runtimeDetails: Record<string, OrderDetail> = {};

  /** Called by patient-context after the Create Order modal closes successfully. */
  addOrder(result: CreatedOrder, patient: { name: string; pid: string }): void {
    const now = new Date();
    const p2  = (n: number) => n.toString().padStart(2, '0');
    const dateStr = `${p2(now.getDate())}.${p2(now.getMonth() + 1)}.${now.getFullYear()} ${p2(now.getHours())}:${p2(now.getMinutes())}`;
    const taskCount = result.tasks.length;
    const taskLabel = `0/${taskCount}`;

    // 1. Dashboard → Orders widget
    this.dashOrders.update(list => [{
      patient:     patient.name,
      pid:         patient.pid,
      orderName:   result.name,
      tasksStatus: `${taskLabel} completed`,
      assignee:    result.responsible.value || result.createdBy,
      status:      'new' as const,
    }, ...list]);

    // 2. Dashboard → Tasks widget (one row per task)
    const newDashTasks: DashTask[] = result.tasks.map(t => {
      const raw = t.schedTimeOverride ?? '09:00';
      const [hh, mm] = raw.split(':').map(Number);
      return {
        patient:  patient.name,
        pid:      patient.pid,
        time:     `${p2(hh ?? 9)}:${p2(mm ?? 0)}`,
        taskName: t.name,
        status:   'new' as const,
      };
    });
    if (newDashTasks.length > 0) {
      this.dashTasks.update(list => [...newDashTasks, ...list]);
    }

    // 3. Care Actions → Orders table
    const newOrderId = `new-${Date.now()}`;
    this.caOrders.update(list => [{
      id:         newOrderId,
      created:    dateStr,
      patient:    patient.name,
      pid:        patient.pid,
      orderType:  result.type,
      orderName:  result.name,
      status:     'new' as const,
      tasks:      taskLabel,
      deadline:   '—',
      unit:       '2102Y',
      assignedTo: result.responsible.value || result.createdBy,
      createdBy:  result.createdBy,
    }, ...list]);

    // 3b. Store detail so the panel can show creation-time data
    this._runtimeDetails[newOrderId] = {
      id:               newOrderId,
      createdAt:        dateStr,
      createdBy:        result.createdBy,
      onBehalfOf:       result.onBehalfOf || undefined,
      urgency:          result.urgency,
      clinicalIntent:   result.clinicalIntent,
      responsibleKind:  (result.responsible.kind.charAt(0).toUpperCase() + result.responsible.kind.slice(1)) as 'Person' | 'Role' | 'Unit',
      responsibleValue: result.responsible.value || result.createdBy,
      approvalStatus:   'draft',
      tasks: result.tasks.map(t => ({
        name:       t.name,
        freq:       t.schedFreqOverride ?? 'Once',
        schedTimes: t.schedTimeOverride ? [t.schedTimeOverride] : [],
        status:     'planned' as const,
        assignee:   t.assigneeOverride ?? undefined,
      })),
    };

    // 4. Care Actions → Tasks table (one row per task)
    const newCaTaskRows: TaskRow[] = result.tasks.map(t => ({
      assigned:    dateStr,
      patient:     patient.name,
      pid:         patient.pid,
      task:        t.name,
      source:      'order',
      sourceLabel: result.name,
      execution:   t.schedFreqOverride ?? 'Daily',
      status:      'new' as const,
      unit:        '2102Y',
      nurse:       result.responsible.value || result.createdBy,
      assignedBy:  result.createdBy,
    }));
    if (newCaTaskRows.length > 0) {
      this.caTaskRows.update(list => [...newCaTaskRows, ...list]);
    }

    // 5. Schedule → add patient row if they're not there yet
    const alreadyInSched = this.caSchedPatients().some(p => p.pid === patient.pid);
    if (!alreadyInSched) {
      this.caSchedPatients.update(list => [
        ...list,
        { name: patient.name, pid: patient.pid, hasIfNeeded: false },
      ]);
    }

    // 6. Schedule → task dots (one per TaskDraft)
    const base = Date.now();
    const newSchedTasks: ScheduleTask[] = result.tasks.map((t, i) => {
      const raw = t.schedTimeOverride ?? '09:00';
      const [hh, mm] = raw.split(':').map(Number);
      return {
        id:       `new-${base}-${i}`,
        patient:  patient.name,
        pid:      patient.pid,
        task:     t.name,
        source:   result.name,
        hour:     hh ?? 9,
        minute:   mm ?? 0,
        duration: 30,
        status:   'planned' as const,
      };
    });
    if (newSchedTasks.length > 0) {
      this.caSchedTasks.update(list => [...list, ...newSchedTasks]);
    }
  }

  /** Used by CareActions.markSchedTask to mutate a schedule task's status. */
  updateSchedTaskStatus(id: string, status: ScheduleTask['status']): void {
    this.caSchedTasks.update(list =>
      list.map(t => t.id === id ? { ...t, status } : t)
    );
  }

  /** Marks an order row as cancelled. */
  cancelOrder(orderId: string): void {
    this.caOrders.update(list =>
      list.map(o => o.id === orderId ? { ...o, status: 'cancelled' as const } : o)
    );
  }

  /** Merges edited (planned) tasks back into existing detail, preserving non-planned tasks unchanged. */
  updateOrderDetail(orderId: string, result: CreatedOrder, existingDetail: OrderDetail): void {
    const preserved = existingDetail.tasks.filter(t => t.status !== 'planned');
    const edited = result.tasks.map(t => ({
      name:       t.name,
      freq:       t.schedFreqOverride ?? 'Once',
      schedTimes: t.schedTimeOverride ? [t.schedTimeOverride] : [],
      status:     'planned' as const,
      assignee:   t.assigneeOverride ?? undefined,
    }));
    this._runtimeDetails[orderId] = {
      ...existingDetail,
      urgency:          result.urgency,
      clinicalIntent:   result.clinicalIntent,
      responsibleKind:  (result.responsible.kind.charAt(0).toUpperCase() + result.responsible.kind.slice(1)) as 'Person' | 'Role' | 'Unit',
      responsibleValue: result.responsible.value || result.createdBy,
      onBehalfOf:       result.onBehalfOf || undefined,
      tasks: [...preserved, ...edited],
    };
    // Update the order row name/type too
    this.caOrders.update(list =>
      list.map(o => o.id === orderId
        ? { ...o, orderType: result.type, orderName: result.name, assignedTo: result.responsible.value || result.createdBy }
        : o)
    );
  }

  /** Returns full detail for a given order id (runtime → mock map → fallback). */
  getOrderDetail(order: OrderRow): OrderDetail {
    return this._runtimeDetails[order.id] ?? ORDER_DETAIL_MAP[order.id] ?? buildFallbackDetail(order);
  }
}
