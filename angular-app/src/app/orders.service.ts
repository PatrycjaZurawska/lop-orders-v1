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
  status: 'new' | 'in-progress' | 'completed';
  severity?: 'critical';
}

export interface DashTask {
  patient: string;
  pid: string;
  time: string;
  taskName: string;
  status: 'new' | 'in-progress' | 'completed';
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
  status: 'planned' | 'completed' | 'not-performed' | 'overdue' | 'new' | 'in-progress';
  severity?: 'critical';
  ifNeeded?: boolean;
  label?: string;  // short text shown next to status icon in the schedule cell
}

export interface SchedulePatient {
  name: string;
  pid: string;
  hasIfNeeded: boolean;
  severity?: 'critical';
  unit?: string;                 // e.g. '2102Y'
  hasOverdueOtherDays?: boolean; // patient has overdue tasks on dates ≠ today
  notes?: string;                // Notizen row text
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
  status: 'new' | 'in-progress' | 'completed' | 'not-performed' | 'deferred' | 'cancelled';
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
  status: 'planned' | 'completed' | 'not-performed' | 'deferred' | 'cancelled';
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
  status: 'new' | 'in-progress' | 'completed' | 'cancelled';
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
  status: 'new' | 'in-progress' | 'completed' | 'overdue' | 'not-performed' | 'deferred' | 'cancelled';
  assignee?: string;
  comment?: string;
  billingCode?: string;                            // e.g. 'AL.10.10' — from catalogue
  billingDuration?: number;                        // LEP minutes (Switzerland)
  estimatedTime?: number;                          // estimated minutes
  timeSpent?: number;                              // minutes actually spent (recorded by executor)
  responsibleClinician?: string;                   // person responsible for this specific task
  performedAt?: string;                            // e.g. '23.04.2026 06:02' — when task was performed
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
  speciality?: string;
  tasks: OrderDetailTask[];
  approvalStatus: 'draft' | 'unsigned' | 'approved';
}

// ── Baseline mock data (previously inlined in each component) ───────────────

const INITIAL_DASH_ORDERS: DashOrder[] = [
  { patient: 'Margaret Collins',  pid: 'P-8801', orderName: 'Post-operative monitoring',       tasksStatus: '2/4 completed', assignee: 'Nurse Sarah Dawson',       status: 'in-progress', severity: 'critical' },
  { patient: 'Margaret Collins',  pid: 'P-8801', orderName: 'IV cefuroxime course',             tasksStatus: '1/3 completed', assignee: 'Nurse Sarah Dawson',       status: 'in-progress', severity: 'critical' },
  { patient: 'James Harrington',  pid: 'P-8802', orderName: 'Cardiac monitoring protocol',      tasksStatus: '2/5 completed', assignee: 'Nurse Claire Morton',      status: 'in-progress', severity: 'critical' },
  { patient: 'Patricia Walsh',    pid: 'P-8803', orderName: 'Hip rehabilitation plan',           tasksStatus: '1/5 completed', assignee: 'Physiotherapist R. King',  status: 'in-progress' },
  { patient: 'Robert Nolan',      pid: 'P-8804', orderName: 'Wound care protocol',               tasksStatus: '2/5 completed', assignee: 'Nurse Tom Bradley',        status: 'in-progress' },
  { patient: 'Dorothy Simmons',   pid: 'P-8805', orderName: 'Nebuliser therapy',                 tasksStatus: '2/4 completed', assignee: 'Nurse Jane Abbott',        status: 'in-progress' },
  { patient: 'William Fletcher',  pid: 'P-8806', orderName: 'Blood glucose monitoring',          tasksStatus: '2/3 completed', assignee: 'Nurse Angela Perry',       status: 'in-progress' },
  { patient: 'Annika Larsson',    pid: 'P-8807', orderName: 'CT chest — radiologist review',     tasksStatus: '1/1 completed', assignee: 'Radiographer A. Ross',     status: 'completed'   },
  { patient: 'Thomas Eriksen',    pid: 'P-8808', orderName: 'Compression stocking therapy',      tasksStatus: '0/1 completed', assignee: 'Nurse Tom Bradley',        status: 'new'         },
  { patient: 'Sandra Torres',     pid: 'P-8809', orderName: 'Bladder catheterisation',            tasksStatus: '0/2 completed', assignee: 'Nurse Claire Morton',      status: 'new'         },
];

const INITIAL_DASH_TASKS: DashTask[] = [
  { patient: 'Margaret Collins',  pid: 'P-8801', time: '06:00', taskName: 'Vital signs — BP, HR, SpO₂, Temp',  status: 'completed',   severity: 'critical', unit: '2102Y', assignedBy: 'Dr. Rachel Webb'  },
  { patient: 'Margaret Collins',  pid: 'P-8801', time: '10:00', taskName: 'IV cefuroxime 750mg',                status: 'in-progress', severity: 'critical', unit: '2102Y', assignedBy: 'Dr. Rachel Webb'  },
  { patient: 'James Harrington',  pid: 'P-8802', time: '08:00', taskName: '12-lead ECG recording',              status: 'completed',   severity: 'critical', unit: '2102Y', assignedBy: 'Dr. Owen Clarke'  },
  { patient: 'James Harrington',  pid: 'P-8802', time: '10:00', taskName: 'Blood glucose check',                status: 'new',         severity: 'critical', unit: '2102Y', assignedBy: 'Dr. Owen Clarke'  },
  { patient: 'Patricia Walsh',    pid: 'P-8803', time: '07:00', taskName: 'Anti-thrombotic stockings',          status: 'completed',                         unit: '3101Y', assignedBy: 'Dr. Fiona Grant'  },
  { patient: 'Patricia Walsh',    pid: 'P-8803', time: '10:00', taskName: 'Physiotherapy — gait training',      status: 'in-progress',                       unit: '3101Y', assignedBy: 'Dr. Fiona Grant'  },
  { patient: 'Robert Nolan',      pid: 'P-8804', time: '09:00', taskName: 'Wound dressing change',              status: 'in-progress',                       unit: '3101Y', assignedBy: 'Dr. Ian Mackay'   },
  { patient: 'Dorothy Simmons',   pid: 'P-8805', time: '08:00', taskName: 'Nebuliser treatment',                status: 'completed',                         unit: '4203B', assignedBy: 'Dr. Helen Shore'  },
  { patient: 'Dorothy Simmons',   pid: 'P-8805', time: '10:00', taskName: 'SpO₂ monitoring',                    status: 'new',                               unit: '4203B', assignedBy: 'Dr. Helen Shore'  },
  { patient: 'William Fletcher',  pid: 'P-8806', time: '07:00', taskName: 'Blood glucose check',                status: 'completed',                         unit: '4203B', assignedBy: 'Dr. Neil Frost'   },
];

const INITIAL_CA_ORDERS: OrderRow[] = [
  { id: 'o1',  created: '09.5.2026 07:20', patient: 'Margaret Collins',  pid: 'P-8801', severity: 'critical', orderType: 'Ward order',     orderName: 'Post-operative monitoring',         status: 'in-progress', tasks: '2/4',  deadline: '16.5.2026', unit: '2102Y', assignedTo: 'Nurse Sarah Dawson',       createdBy: 'Dr. Rachel Webb'    },
  { id: 'o2',  created: '09.5.2026 07:20', patient: 'Margaret Collins',  pid: 'P-8801', severity: 'critical', orderType: 'Ward order',     orderName: 'IV cefuroxime 750mg course',         status: 'in-progress', tasks: '1/3',  deadline: '16.5.2026', unit: '2102Y', assignedTo: 'Nurse Sarah Dawson',       createdBy: 'Dr. Rachel Webb'    },
  { id: 'o3',  created: '10.5.2026 09:45', patient: 'James Harrington',  pid: 'P-8802', severity: 'critical', orderType: 'Ward order',     orderName: 'Cardiac monitoring protocol',        status: 'in-progress', tasks: '2/5',  deadline: '17.5.2026', unit: '2102Y', assignedTo: 'Nurse Claire Morton',     createdBy: 'Dr. Owen Clarke'    },
  { id: 'o4',  created: '10.5.2026 09:45', patient: 'James Harrington',  pid: 'P-8802', severity: 'critical', orderType: 'Ward order',     orderName: 'Anticoagulation — enoxaparin',       status: 'in-progress', tasks: '3/4',  deadline: '17.5.2026', unit: '2102Y', assignedTo: 'Nurse Claire Morton',     createdBy: 'Dr. Owen Clarke'    },
  { id: 'o5',  created: '08.5.2026 11:10', patient: 'Patricia Walsh',    pid: 'P-8803',                       orderType: 'Ward order',     orderName: 'Hip rehabilitation plan',             status: 'in-progress', tasks: '1/5',  deadline: '20.5.2026', unit: '3101Y', assignedTo: 'Physiotherapist R. King', createdBy: 'Dr. Fiona Grant'    },
  { id: 'o6',  created: '07.5.2026 14:30', patient: 'Robert Nolan',      pid: 'P-8804',                       orderType: 'Ward order',     orderName: 'Wound care protocol',                 status: 'in-progress', tasks: '2/5',  deadline: '18.5.2026', unit: '3101Y', assignedTo: 'Nurse Tom Bradley',       createdBy: 'Dr. Ian Mackay'     },
  { id: 'o7',  created: '07.5.2026 14:30', patient: 'Robert Nolan',      pid: 'P-8804',                       orderType: 'Ward order',     orderName: 'Oral amoxicillin 500mg course',       status: 'in-progress', tasks: '2/2',  deadline: '17.5.2026', unit: '3101Y', assignedTo: 'Nurse Tom Bradley',       createdBy: 'Dr. Ian Mackay'     },
  { id: 'o8',  created: '11.5.2026 08:00', patient: 'Dorothy Simmons',   pid: 'P-8805',                       orderType: 'Ward order',     orderName: 'Nebuliser therapy',                   status: 'in-progress', tasks: '2/4',  deadline: '15.5.2026', unit: '4203B', assignedTo: 'Nurse Jane Abbott',       createdBy: 'Dr. Helen Shore'    },
  { id: 'o9',  created: '11.5.2026 08:00', patient: 'Dorothy Simmons',   pid: 'P-8805',                       orderType: 'Ward order',     orderName: 'Respiratory monitoring',              status: 'in-progress', tasks: '3/5',  deadline: '15.5.2026', unit: '4203B', assignedTo: 'Nurse Jane Abbott',       createdBy: 'Dr. Helen Shore'    },
  { id: 'o10', created: '12.5.2026 10:15', patient: 'William Fletcher',  pid: 'P-8806',                       orderType: 'Ward order',     orderName: 'Blood glucose monitoring',            status: 'in-progress', tasks: '2/3',  deadline: '19.5.2026', unit: '4203B', assignedTo: 'Nurse Angela Perry',      createdBy: 'Dr. Neil Frost'     },
  { id: 'o11', created: '12.5.2026 10:15', patient: 'William Fletcher',  pid: 'P-8806',                       orderType: 'Ward order',     orderName: 'Basal-bolus insulin protocol',         status: 'in-progress', tasks: '1/3',  deadline: '19.5.2026', unit: '4203B', assignedTo: 'Nurse Angela Perry',      createdBy: 'Dr. Neil Frost'     },
  { id: 'o12', created: '05.5.2026 15:00', patient: 'Annika Larsson',    pid: 'P-8807',                       orderType: 'Referral order', orderName: 'CT chest — radiologist review',       status: 'completed',   tasks: '1/1',  deadline: '07.5.2026', unit: '1104A', assignedTo: 'Radiographer A. Ross',    createdBy: 'Dr. Stefan Meier'   },
  { id: 'o13', created: '06.5.2026 09:00', patient: 'Thomas Eriksen',    pid: 'P-8808',                       orderType: 'Ward order',     orderName: 'Compression stocking therapy',        status: 'new',         tasks: '0/1',  deadline: '13.5.2026', unit: '3101Y', assignedTo: 'Nurse Tom Bradley',       createdBy: 'Dr. Fiona Grant'    },
  { id: 'o14', created: '12.5.2026 17:30', patient: 'Sandra Torres',     pid: 'P-8809',                       orderType: 'Phone order',    orderName: 'Bladder catheterisation',              status: 'new',         tasks: '0/2',  deadline: '13.5.2026', unit: '2102Y', assignedTo: 'Nurse Claire Morton',     createdBy: 'Dr. Rachel Webb'    },
  { id: 'o15', created: '01.5.2026 13:20', patient: 'Henrik Olsen',      pid: 'P-8810',                       orderType: 'Referral order', orderName: 'Physiotherapy — post knee repair',     status: 'in-progress', tasks: '3/6',  deadline: '15.5.2026', unit: '3101Y', assignedTo: 'Physiotherapist R. King', createdBy: 'Dr. Ian Mackay'     },
  { id: 'o16', created: '02.5.2026 11:00', patient: 'Laura Petersen',    pid: 'P-8811',                       orderType: 'Ward order',     orderName: 'Discharge planning',                  status: 'completed',   tasks: '2/2',  deadline: '10.5.2026', unit: '2102Y', assignedTo: 'Nurse Sarah Dawson',      createdBy: 'Dr. Rachel Webb'    },
  { id: 'o17', created: '29.4.2026 10:45', patient: 'Clara Hoffmann',    pid: 'P-8812',                       orderType: 'Ward order',     orderName: 'Nutrition assessment',                status: 'completed',   tasks: '3/3',  deadline: '06.5.2026', unit: '4203B', assignedTo: 'Dietitian K. Ellis',      createdBy: 'Dr. Neil Frost'     },
  { id: 'o18', created: '04.5.2026 08:30', patient: 'Mikkel Jensen',     pid: 'P-8813',                       orderType: 'Ward order',     orderName: 'Pain management plan',                status: 'cancelled',   tasks: '1/4',  deadline: '09.5.2026', unit: '3101Y', assignedTo: 'Nurse Tom Bradley',       createdBy: 'Dr. Ian Mackay'     },
];

// ── Order detail mocks (keyed by order id) ───────────────────────────────────
// ASSUMPTION: Detail data is mocked per order; real implementation would fetch from API.
const ORDER_DETAIL_MAP: Record<string, OrderDetail> = {
  o1: {
    id: 'o1', createdAt: '09.05.2026  07:20', createdBy: 'Dr. Rachel Webb',
    urgency: 'Critical', approvalStatus: 'unsigned',
    clinicalIntent: 'Patient post abdominal surgery, day 4. Monitor vitals and pain every 4 hours. Wound drain in situ — inspect and document output. Ensure IV line is patent.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Sarah Dawson', speciality: 'Surgery',
    tasks: [
      { name: 'Vital signs — BP, HR, RR, SpO₂, Temp',    freq: 'Every 4h',  schedTimes: ['06:00','10:00','14:00','18:00','22:00'], status: 'new', assignee: 'Nurse Sarah Dawson', estimatedTime: 10, responsibleClinician: 'Nurse Sarah Dawson' },
      { name: 'IV access patency check',                   freq: 'Every 8h',  schedTimes: ['06:00','14:00','22:00'],                 status: 'new', assignee: 'Nurse Sarah Dawson', estimatedTime: 5,  responsibleClinician: 'Nurse Sarah Dawson' },
      { name: 'Pain assessment — NRS scale',               freq: '3× daily',  schedTimes: ['08:00','14:00','20:00'],                 status: 'new', assignee: 'Nurse Sarah Dawson', estimatedTime: 8  },
      { name: 'Wound drain inspection — document output',  freq: '2× daily',  schedTimes: ['08:00','18:00'],                         status: 'new', assignee: 'Nurse Sarah Dawson', estimatedTime: 15 },
      { name: 'Rescue analgesia — IV morphine 2mg',        freq: 'If needed', status: 'new', assignee: 'Nurse Sarah Dawson', estimatedTime: 10 },
      { name: 'Vital signs — BP, HR, RR, SpO₂, Temp',    freq: 'Every 4h',  schedTimes: [], status: 'completed', assignee: 'Nurse Sarah Dawson', responsibleClinician: 'Nurse Sarah Dawson', timeSpent: 12, billingCode: 'AL.10.10', billingDuration: 15, performedAt: '13.05.2026 06:02' },
      { name: 'IV access patency check',                   freq: 'Every 8h',  schedTimes: [], status: 'completed', assignee: 'Nurse Sarah Dawson', responsibleClinician: 'Nurse Sarah Dawson', timeSpent: 5,  billingCode: 'AL.10.12', performedAt: '13.05.2026 06:08' },
      { name: 'Pain assessment — NRS scale',               freq: '3× daily',  schedTimes: [], status: 'not-performed', assignee: 'Nurse Sarah Dawson', comment: 'Patient was asleep — rescheduled to next round', performedAt: '13.05.2026 08:00' },
    ],
  },
  o2: {
    id: 'o2', createdAt: '09.05.2026  07:20', createdBy: 'Dr. Rachel Webb',
    urgency: 'High', approvalStatus: 'approved',
    clinicalIntent: 'IV cefuroxime for surgical site infection prophylaxis. 7-day course. Monitor renal function and signs of allergic reaction.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Sarah Dawson', speciality: 'Infectious Disease',
    tasks: [
      { name: 'Administer IV cefuroxime 750mg',              freq: 'Every 8h',  schedTimes: ['06:00','14:00','22:00'], status: 'new', assignee: 'Nurse Sarah Dawson', billingCode: 'MD.30.05', billingDuration: 15, estimatedTime: 15, responsibleClinician: 'Nurse Sarah Dawson' },
      { name: 'Renal function — urea & creatinine sample',   freq: '2× daily',  schedTimes: ['07:00','19:00'],         status: 'new', assignee: 'Lab technician',     billingCode: 'LA.05.01', billingDuration: 10, estimatedTime: 10 },
      { name: 'Document IV site — signs of phlebitis',       freq: 'Every 8h',  schedTimes: ['06:00','14:00','22:00'], status: 'new', assignee: 'Nurse Sarah Dawson', estimatedTime: 5  },
    ],
  },
  o3: {
    id: 'o3', createdAt: '10.05.2026  09:45', createdBy: 'Dr. Owen Clarke',
    urgency: 'Critical', approvalStatus: 'approved',
    clinicalIntent: 'Continuous cardiac monitoring post-arrhythmia episode. 12-lead ECG twice daily. Telemetry active. Holter monitor review pending.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Claire Morton',
    tasks: [
      { name: '12-lead ECG recording',                         freq: '2× daily',  schedTimes: ['08:00','20:00'],                         status: 'completed', assignee: 'Nurse Claire Morton', billingCode: 'AL.10.10', billingDuration: 15 },
      { name: 'Vital signs + telemetry check',                 freq: 'Every 4h',  schedTimes: ['06:00','10:00','14:00','18:00','22:00'],  status: 'new',   assignee: 'Nurse Claire Morton' },
      { name: 'Blood glucose check',                           freq: '3× daily',  schedTimes: ['07:00','12:00','18:00'],                  status: 'new',   assignee: 'Nurse Claire Morton' },
      { name: 'Document cardiac rhythm — Holter output',       freq: 'Once',      schedTimes: ['16:00'],                                 status: 'new',   assignee: 'Dr. Owen Clarke'     },
      { name: 'Patient education — activity restrictions',     freq: 'Once',      schedTimes: ['11:00'],                                 status: 'completed', assignee: 'Nurse Claire Morton' },
    ],
  },
  o4: {
    id: 'o4', createdAt: '10.05.2026  09:45', createdBy: 'Dr. Owen Clarke',
    urgency: 'High', approvalStatus: 'approved',
    clinicalIntent: 'Enoxaparin 80mg SC once daily for DVT prophylaxis. Continue until fully ambulatory. Monitor platelet count.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Claire Morton',
    tasks: [
      { name: 'Administer enoxaparin 80mg SC',        freq: 'Daily',    schedTimes: ['21:00'],         status: 'new',   assignee: 'Nurse Claire Morton', billingCode: 'MD.30.10', billingDuration: 10 },
      { name: 'Platelet count — blood sample',        freq: '2× daily', schedTimes: ['07:00','19:00'], status: 'new',   assignee: 'Lab technician',      billingCode: 'LA.05.02', billingDuration: 10 },
      { name: 'Document injection site — bruising',   freq: 'Daily',    schedTimes: ['21:00'],         status: 'new',   assignee: 'Nurse Claire Morton' },
      { name: 'Ambulation assessment',                freq: 'Daily',    schedTimes: ['10:00'],         status: 'completed', assignee: 'Nurse Claire Morton' },
    ],
  },
  o5: {
    id: 'o5', createdAt: '08.05.2026  11:10', createdBy: 'Dr. Fiona Grant',
    urgency: 'Normal', approvalStatus: 'unsigned',
    clinicalIntent: 'Post left hip fracture fixation rehabilitation. Patient mobilising with walking frame. Goal: independent on flat surface by discharge.',
    responsibleKind: 'Person', responsibleValue: 'Physiotherapist R. King',
    tasks: [
      { name: 'Physiotherapy — gait training',        freq: 'Daily',     schedTimes: ['10:00'],                 status: 'new',   assignee: 'Physiotherapist R. King', billingCode: 'PT.20.15', billingDuration: 45 },
      { name: 'Pain assessment — NRS scale',          freq: '3× daily',  schedTimes: ['08:00','14:00','20:00'], status: 'new',   assignee: 'Nurse Sarah Dawson' },
      { name: 'Anti-thrombotic stockings',            freq: 'Daily',     schedTimes: ['07:00'],                 status: 'completed', assignee: 'Nurse Sarah Dawson',      billingCode: 'NU.15.05', billingDuration: 10 },
      { name: 'Oral paracetamol 1g',                  freq: '3× daily',  schedTimes: ['08:00','14:00','20:00'], status: 'new',   assignee: 'Nurse Sarah Dawson' },
      { name: 'Wound inspection and dressing',        freq: 'If needed', schedTimes: [],                        status: 'new',   assignee: 'Nurse Sarah Dawson' },
    ],
  },
  o6: {
    id: 'o6', createdAt: '07.05.2026  14:30', createdBy: 'Dr. Ian Mackay',
    urgency: 'Normal', approvalStatus: 'draft',
    clinicalIntent: 'Venous leg ulcer with secondary infection, left lower limb. Wound bed preparation with Betadine compress. Daily measurement and photo documentation.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Tom Bradley',
    tasks: [
      { name: 'Wound dressing change — Betadine compress',  freq: 'Daily',     schedTimes: ['09:00'],         status: 'completed', assignee: 'Nurse Tom Bradley', billingCode: 'NU.15.10', billingDuration: 20 },
      { name: 'Swab culture — wound bed',                   freq: 'Once',      schedTimes: ['09:00'],         status: 'completed', assignee: 'Lab technician',    billingCode: 'LA.05.01', billingDuration: 10 },
      { name: 'Compression therapy — lower limb',           freq: 'Daily',     schedTimes: ['08:00'],         status: 'new',   assignee: 'Nurse Tom Bradley' },
      { name: 'Oral amoxicillin 500mg',                     freq: '2× daily',  schedTimes: ['08:00','20:00'], status: 'new',   assignee: 'Nurse Tom Bradley' },
      { name: 'Photograph and measure wound',               freq: 'If needed', schedTimes: [],                status: 'new',   assignee: 'Nurse Tom Bradley' },
    ],
  },
  o8: {
    id: 'o8', createdAt: '11.05.2026  08:00', createdBy: 'Dr. Helen Shore',
    urgency: 'High', approvalStatus: 'approved',
    clinicalIntent: 'COPD exacerbation. Nebuliser salbutamol/ipratropium 4× daily. Oxygen 2L/min nasal cannula. SpO₂ target 88–92%.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Jane Abbott',
    tasks: [
      { name: 'Nebuliser — salbutamol/ipratropium',     freq: '4× daily',  schedTimes: ['08:00','12:00','16:00','20:00'],          status: 'new',   assignee: 'Nurse Jane Abbott', billingCode: 'NU.20.10', billingDuration: 20 },
      { name: 'SpO₂ monitoring — check and document',   freq: 'Every 4h',  schedTimes: ['06:00','10:00','14:00','18:00','22:00'],  status: 'new',   assignee: 'Nurse Jane Abbott' },
      { name: 'Administer oxygen 2L/min — document',    freq: 'Every 4h',  schedTimes: ['06:00','10:00','14:00','18:00','22:00'],  status: 'new',   assignee: 'Nurse Jane Abbott' },
      { name: 'Blood gas sample — ABG',                  freq: '2× daily',  schedTimes: ['07:00','19:00'],                         status: 'new',   assignee: 'Lab technician',    billingCode: 'LA.05.03', billingDuration: 15 },
    ],
  },
  o10: {
    id: 'o10', createdAt: '12.05.2026  10:15', createdBy: 'Dr. Neil Frost',
    urgency: 'Normal', approvalStatus: 'approved',
    clinicalIntent: 'Type 2 DM with poor glycaemic control. Basal-bolus insulin regime. Target glucose 6–10 mmol/L. Record all readings and doses.',
    responsibleKind: 'Person', responsibleValue: 'Nurse Angela Perry',
    tasks: [
      { name: 'Blood glucose check — capillary',          freq: '4× daily',  schedTimes: ['07:00','11:00','17:00','21:00'], status: 'new',   assignee: 'Nurse Angela Perry' },
      { name: 'Administer insulin — per sliding scale',   freq: '3× daily',  schedTimes: ['08:00','13:00','21:00'],         status: 'new',   assignee: 'Nurse Angela Perry', billingCode: 'MD.30.15', billingDuration: 10 },
      { name: 'Nutrition observation — meal intake',      freq: '3× daily',  schedTimes: ['08:00','13:00','18:00'],         status: 'new',   assignee: 'Nurse Angela Perry' },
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
    assigned: '13.5.2026 06:00', patient: 'Margaret Collins', pid: 'P-8801', severity: 'critical',
    task: 'Vital signs — BP, HR, SpO₂, Temp', source: 'order', sourceLabel: 'Order o1',
    execution: 'Every 4 hours', status: 'completed', unit: '2102Y',
    nurse: 'Nurse Sarah Dawson', assignedBy: 'Dr. Rachel Webb',
    occurrences: [
      { scheduledAt: '13.05.2026 06:00', status: 'completed', executor: 'Nurse Sarah Dawson', timeSpent: 8 },
      { scheduledAt: '13.05.2026 10:00', status: 'completed', executor: 'Nurse Sarah Dawson', timeSpent: 7 },
      { scheduledAt: '13.05.2026 14:00', status: 'planned',   executor: 'Nurse Sarah Dawson' },
      { scheduledAt: '13.05.2026 18:00', status: 'planned',   executor: 'Nurse Sarah Dawson' },
      { scheduledAt: '13.05.2026 22:00', status: 'planned',   executor: 'Nurse Sarah Dawson' },
    ],
  },
  {
    assigned: '13.5.2026 14:00', patient: 'Margaret Collins', pid: 'P-8801', severity: 'critical',
    task: 'IV cefuroxime 750mg', source: 'order', sourceLabel: 'Order o2',
    execution: 'Every 8 hours', status: 'in-progress', unit: '2102Y',
    nurse: 'Nurse Sarah Dawson', assignedBy: 'Dr. Rachel Webb', billingCode: 'MD.30.05', billingDuration: 15,
    occurrences: [
      { scheduledAt: '13.05.2026 06:00', status: 'completed', executor: 'Nurse Sarah Dawson', timeSpent: 15 },
      { scheduledAt: '13.05.2026 14:00', status: 'planned',   executor: 'Nurse Sarah Dawson' },
      { scheduledAt: '13.05.2026 22:00', status: 'planned',   executor: 'Nurse Sarah Dawson' },
    ],
  },
  {
    assigned: '13.5.2026 08:00', patient: 'James Harrington', pid: 'P-8802', severity: 'critical',
    task: '12-lead ECG recording', source: 'order', sourceLabel: 'Order o3',
    execution: '2× daily', status: 'completed', unit: '2102Y',
    nurse: 'Nurse Claire Morton', assignedBy: 'Dr. Owen Clarke', billingCode: 'AL.10.10', billingDuration: 15,
    occurrences: [
      { scheduledAt: '13.05.2026 08:00', status: 'completed', executor: 'Nurse Claire Morton', timeSpent: 12 },
      { scheduledAt: '13.05.2026 20:00', status: 'planned',   executor: 'Nurse Claire Morton' },
    ],
  },
  {
    assigned: '13.5.2026 21:00', patient: 'James Harrington', pid: 'P-8802', severity: 'critical',
    task: 'Administer enoxaparin 80mg SC', source: 'order', sourceLabel: 'Order o4',
    execution: 'Daily at 21:00', status: 'new', unit: '2102Y',
    nurse: 'Nurse Claire Morton', assignedBy: 'Dr. Owen Clarke', billingCode: 'MD.30.10', billingDuration: 10,
    occurrences: [
      { scheduledAt: '13.05.2026 21:00', status: 'planned', executor: 'Nurse Claire Morton' },
    ],
  },
  {
    assigned: '13.5.2026 10:00', patient: 'Patricia Walsh', pid: 'P-8803',
    task: 'Physiotherapy — gait training', source: 'order', sourceLabel: 'Order o5',
    execution: 'Daily at 10:00', status: 'in-progress', unit: '3101Y',
    nurse: 'Physiotherapist R. King', assignedBy: 'Dr. Fiona Grant', billingCode: 'PT.20.15', billingDuration: 45,
    occurrences: [
      { scheduledAt: '13.05.2026 10:00', status: 'planned', executor: 'Physiotherapist R. King' },
    ],
  },
  {
    assigned: '13.5.2026 07:00', patient: 'Patricia Walsh', pid: 'P-8803',
    task: 'Anti-thrombotic stockings', source: 'order', sourceLabel: 'Order o5',
    execution: 'Daily at 07:00', status: 'completed', unit: '3101Y',
    nurse: 'Nurse Sarah Dawson', assignedBy: 'Dr. Fiona Grant',
    occurrences: [
      { scheduledAt: '13.05.2026 07:00', status: 'completed', executor: 'Nurse Sarah Dawson', timeSpent: 10 },
    ],
  },
  {
    assigned: '13.5.2026 09:00', patient: 'Robert Nolan', pid: 'P-8804',
    task: 'Wound dressing change — Betadine', source: 'order', sourceLabel: 'Order o6',
    execution: 'Daily at 09:00', status: 'in-progress', unit: '3101Y',
    nurse: 'Nurse Tom Bradley', assignedBy: 'Dr. Ian Mackay', billingCode: 'NU.15.10', billingDuration: 20,
    occurrences: [
      { scheduledAt: '13.05.2026 09:00', status: 'planned', executor: 'Nurse Tom Bradley' },
    ],
  },
  {
    assigned: '13.5.2026 08:00', patient: 'Robert Nolan', pid: 'P-8804',
    task: 'Oral amoxicillin 500mg', source: 'order', sourceLabel: 'Order o7',
    execution: '2× daily', status: 'completed', unit: '3101Y',
    nurse: 'Nurse Tom Bradley', assignedBy: 'Dr. Ian Mackay',
    occurrences: [
      { scheduledAt: '13.05.2026 08:00', status: 'completed', executor: 'Nurse Tom Bradley', timeSpent: 5 },
      { scheduledAt: '13.05.2026 20:00', status: 'planned',   executor: 'Nurse Tom Bradley' },
    ],
  },
  {
    assigned: '13.5.2026 08:00', patient: 'Dorothy Simmons', pid: 'P-8805',
    task: 'Nebuliser — salbutamol/ipratropium', source: 'order', sourceLabel: 'Order o8',
    execution: '4× daily', status: 'completed', unit: '4203B',
    nurse: 'Nurse Jane Abbott', assignedBy: 'Dr. Helen Shore', billingCode: 'NU.20.10', billingDuration: 20,
    occurrences: [
      { scheduledAt: '13.05.2026 08:00', status: 'completed', executor: 'Nurse Jane Abbott', timeSpent: 20 },
      { scheduledAt: '13.05.2026 12:00', status: 'completed', executor: 'Nurse Jane Abbott', timeSpent: 18 },
      { scheduledAt: '13.05.2026 16:00', status: 'planned',   executor: 'Nurse Jane Abbott' },
      { scheduledAt: '13.05.2026 20:00', status: 'planned',   executor: 'Nurse Jane Abbott' },
    ],
  },
  {
    assigned: '13.5.2026 06:00', patient: 'Dorothy Simmons', pid: 'P-8805',
    task: 'SpO₂ monitoring — check and document', source: 'order', sourceLabel: 'Order o9',
    execution: 'Every 4 hours', status: 'in-progress', unit: '4203B',
    nurse: 'Nurse Jane Abbott', assignedBy: 'Dr. Helen Shore',
    occurrences: [
      { scheduledAt: '13.05.2026 06:00', status: 'completed', executor: 'Nurse Jane Abbott', timeSpent: 5 },
      { scheduledAt: '13.05.2026 10:00', status: 'completed', executor: 'Nurse Jane Abbott', timeSpent: 5 },
      { scheduledAt: '13.05.2026 14:00', status: 'planned',   executor: 'Nurse Jane Abbott' },
      { scheduledAt: '13.05.2026 18:00', status: 'planned',   executor: 'Nurse Jane Abbott' },
      { scheduledAt: '13.05.2026 22:00', status: 'planned',   executor: 'Nurse Jane Abbott' },
    ],
  },
  {
    assigned: '13.5.2026 07:00', patient: 'William Fletcher', pid: 'P-8806',
    task: 'Blood glucose check — capillary', source: 'order', sourceLabel: 'Order o10',
    execution: '4× daily', status: 'completed', unit: '4203B',
    nurse: 'Nurse Angela Perry', assignedBy: 'Dr. Neil Frost',
    occurrences: [
      { scheduledAt: '13.05.2026 07:00', status: 'completed', executor: 'Nurse Angela Perry', timeSpent: 5 },
      { scheduledAt: '13.05.2026 11:00', status: 'completed', executor: 'Nurse Angela Perry', timeSpent: 5 },
      { scheduledAt: '13.05.2026 17:00', status: 'planned',   executor: 'Nurse Angela Perry' },
      { scheduledAt: '13.05.2026 21:00', status: 'planned',   executor: 'Nurse Angela Perry' },
    ],
  },
  {
    assigned: '13.5.2026 08:00', patient: 'William Fletcher', pid: 'P-8806',
    task: 'Administer insulin — per sliding scale', source: 'order', sourceLabel: 'Order o11',
    execution: '3× daily', status: 'in-progress', unit: '4203B',
    nurse: 'Nurse Angela Perry', assignedBy: 'Dr. Neil Frost', billingCode: 'MD.30.15', billingDuration: 10,
    occurrences: [
      { scheduledAt: '13.05.2026 08:00', status: 'completed', executor: 'Nurse Angela Perry', timeSpent: 10 },
      { scheduledAt: '13.05.2026 13:00', status: 'planned',   executor: 'Nurse Angela Perry' },
      { scheduledAt: '13.05.2026 21:00', status: 'planned',   executor: 'Nurse Angela Perry' },
    ],
  },
];

const INITIAL_SCHED_PATIENTS: SchedulePatient[] = [
  { name: 'Margaret Collins',  pid: 'P-8801', hasIfNeeded: true,  unit: '2102Y', severity: 'critical',
    notes: 'Post-op day 4. Wound drain in situ — document output. BP target <140/90. Pressure ulcer risk (Waterlow 17). (Webb)' },
  { name: 'James Harrington',  pid: 'P-8802', hasIfNeeded: true,  unit: '2102Y', severity: 'critical',
    notes: 'Telemetry active. NBM until cardiology review. Enoxaparin once daily at 21:00. Allergy: Aspirin. (Clarke)' },
  { name: 'Patricia Walsh',    pid: 'P-8803', hasIfNeeded: true,  unit: '3101Y',
    notes: 'Weight-bearing as tolerated with walking frame. Compression stockings both legs. NRS pain target ≤3. (Grant)' },
  { name: 'Robert Nolan',      pid: 'P-8804', hasIfNeeded: true,  unit: '3101Y',
    notes: 'Venous leg ulcer — left lower limb. Daily dressing change with Betadine compress. Amoxicillin course day 7/10. (Mackay)' },
  { name: 'Dorothy Simmons',   pid: 'P-8805', hasIfNeeded: true,  unit: '4203B',
    notes: 'COPD exacerbation. Oxygen 2L/min via nasal cannula. SpO₂ target 88–92%. Nebuliser 4× daily. (Shore)' },
  { name: 'William Fletcher',  pid: 'P-8806', hasIfNeeded: true,  unit: '4203B',
    notes: 'Type 2 DM. Basal-bolus insulin. Target glucose 6–10 mmol/L. Check glucose before each meal and at 21:00. (Frost)' },
];

const INITIAL_SCHED_TASKS: ScheduleTask[] = [
  // ── Margaret Collins (P-8801) ── Critical, post-op
  { id: 's101', patient: 'Margaret Collins', pid: 'P-8801', task: 'Vital signs — BP, HR, SpO₂, Temp',    source: 'Order o1', hour: 6,  minute: 0, duration: 10, status: 'completed',   label: '' },
  { id: 's102', patient: 'Margaret Collins', pid: 'P-8801', task: 'Vital signs — BP, HR, SpO₂, Temp',    source: 'Order o1', hour: 10, minute: 0, duration: 10, status: 'completed',   label: '' },
  { id: 's103', patient: 'Margaret Collins', pid: 'P-8801', task: 'Vital signs — BP, HR, SpO₂, Temp',    source: 'Order o1', hour: 14, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's104', patient: 'Margaret Collins', pid: 'P-8801', task: 'Vital signs — BP, HR, SpO₂, Temp',    source: 'Order o1', hour: 18, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's105', patient: 'Margaret Collins', pid: 'P-8801', task: 'Vital signs — BP, HR, SpO₂, Temp',    source: 'Order o1', hour: 22, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's106', patient: 'Margaret Collins', pid: 'P-8801', task: 'IV cefuroxime 750mg',                  source: 'Order o2', hour: 6,  minute: 0, duration: 15, status: 'completed',   label: '' },
  { id: 's107', patient: 'Margaret Collins', pid: 'P-8801', task: 'IV cefuroxime 750mg',                  source: 'Order o2', hour: 14, minute: 0, duration: 15, status: 'in-progress', label: '' },
  { id: 's108', patient: 'Margaret Collins', pid: 'P-8801', task: 'IV cefuroxime 750mg',                  source: 'Order o2', hour: 22, minute: 0, duration: 15, status: 'new',          label: '' },
  { id: 's109', patient: 'Margaret Collins', pid: 'P-8801', task: 'Pain assessment — NRS scale',          source: 'Order o1', hour: 8,  minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's110', patient: 'Margaret Collins', pid: 'P-8801', task: 'Pain assessment — NRS scale',          source: 'Order o1', hour: 14, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's111', patient: 'Margaret Collins', pid: 'P-8801', task: 'Pain assessment — NRS scale',          source: 'Order o1', hour: 20, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's112', patient: 'Margaret Collins', pid: 'P-8801', task: 'Wound drain inspection',               source: 'Order o1', hour: 8,  minute: 0, duration: 10, status: 'completed',   label: '' },
  { id: 's113', patient: 'Margaret Collins', pid: 'P-8801', task: 'Wound drain inspection',               source: 'Order o1', hour: 18, minute: 0, duration: 10, status: 'new',          label: '' },

  // ── James Harrington (P-8802) ── Critical, cardiac
  { id: 's201', patient: 'James Harrington', pid: 'P-8802', task: '12-lead ECG recording',                source: 'Order o3', hour: 8,  minute: 0, duration: 15, status: 'completed',   label: '' },
  { id: 's202', patient: 'James Harrington', pid: 'P-8802', task: '12-lead ECG recording',                source: 'Order o3', hour: 20, minute: 0, duration: 15, status: 'new',          label: '' },
  { id: 's203', patient: 'James Harrington', pid: 'P-8802', task: 'Vital signs + telemetry check',        source: 'Order o3', hour: 6,  minute: 0, duration: 10, status: 'completed',   label: '' },
  { id: 's204', patient: 'James Harrington', pid: 'P-8802', task: 'Vital signs + telemetry check',        source: 'Order o3', hour: 10, minute: 0, duration: 10, status: 'completed',   label: '' },
  { id: 's205', patient: 'James Harrington', pid: 'P-8802', task: 'Vital signs + telemetry check',        source: 'Order o3', hour: 14, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's206', patient: 'James Harrington', pid: 'P-8802', task: 'Vital signs + telemetry check',        source: 'Order o3', hour: 18, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's207', patient: 'James Harrington', pid: 'P-8802', task: 'Vital signs + telemetry check',        source: 'Order o3', hour: 22, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's208', patient: 'James Harrington', pid: 'P-8802', task: 'Administer enoxaparin 80mg SC',        source: 'Order o4', hour: 21, minute: 0, duration: 10, status: 'new',          label: '' },
  { id: 's209', patient: 'James Harrington', pid: 'P-8802', task: 'Blood glucose check',                  source: 'Order o3', hour: 7,  minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's210', patient: 'James Harrington', pid: 'P-8802', task: 'Blood glucose check',                  source: 'Order o3', hour: 12, minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's211', patient: 'James Harrington', pid: 'P-8802', task: 'Blood glucose check',                  source: 'Order o3', hour: 18, minute: 0, duration: 5,  status: 'new',          label: '' },

  // ── Patricia Walsh (P-8803) ── Hip rehabilitation
  { id: 's301', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Physiotherapy — gait training',        source: 'Order o5', hour: 10, minute: 0, duration: 45, status: 'in-progress', label: '' },
  { id: 's302', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Anti-thrombotic stockings',            source: 'Order o5', hour: 7,  minute: 0, duration: 10, status: 'completed',   label: '' },
  { id: 's303', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Pain assessment — NRS scale',          source: 'Order o5', hour: 8,  minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's304', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Pain assessment — NRS scale',          source: 'Order o5', hour: 14, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's305', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Pain assessment — NRS scale',          source: 'Order o5', hour: 20, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's306', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Oral paracetamol 1g',                  source: 'Order o5', hour: 8,  minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's307', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Oral paracetamol 1g',                  source: 'Order o5', hour: 14, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's308', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Oral paracetamol 1g',                  source: 'Order o5', hour: 20, minute: 0, duration: 5,  status: 'new',          label: '' },

  // ── Robert Nolan (P-8804) ── Wound care
  { id: 's401', patient: 'Robert Nolan',     pid: 'P-8804', task: 'Wound dressing change — Betadine',     source: 'Order o6', hour: 9,  minute: 0, duration: 20, status: 'in-progress', label: '' },
  { id: 's402', patient: 'Robert Nolan',     pid: 'P-8804', task: 'Oral amoxicillin 500mg',               source: 'Order o7', hour: 8,  minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's403', patient: 'Robert Nolan',     pid: 'P-8804', task: 'Oral amoxicillin 500mg',               source: 'Order o7', hour: 20, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's404', patient: 'Robert Nolan',     pid: 'P-8804', task: 'Compression therapy — lower limb',     source: 'Order o6', hour: 8,  minute: 0, duration: 15, status: 'completed',   label: '' },

  // ── Dorothy Simmons (P-8805) ── COPD / Respiratory
  { id: 's501', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Nebuliser — salbutamol/ipratropium',   source: 'Order o8', hour: 8,  minute: 0, duration: 20, status: 'completed',   label: '' },
  { id: 's502', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Nebuliser — salbutamol/ipratropium',   source: 'Order o8', hour: 12, minute: 0, duration: 20, status: 'completed',   label: '' },
  { id: 's503', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Nebuliser — salbutamol/ipratropium',   source: 'Order o8', hour: 16, minute: 0, duration: 20, status: 'new',          label: '' },
  { id: 's504', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Nebuliser — salbutamol/ipratropium',   source: 'Order o8', hour: 20, minute: 0, duration: 20, status: 'new',          label: '' },
  { id: 's505', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'SpO₂ monitoring — check and document', source: 'Order o9', hour: 6,  minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's506', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'SpO₂ monitoring — check and document', source: 'Order o9', hour: 10, minute: 0, duration: 5,  status: 'completed',   label: '' },
  { id: 's507', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'SpO₂ monitoring — check and document', source: 'Order o9', hour: 14, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's508', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'SpO₂ monitoring — check and document', source: 'Order o9', hour: 18, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's509', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'SpO₂ monitoring — check and document', source: 'Order o9', hour: 22, minute: 0, duration: 5,  status: 'new',          label: '' },
  { id: 's510', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Blood gas sample — ABG',               source: 'Order o8', hour: 7,  minute: 0, duration: 15, status: 'completed',   label: '' },
  { id: 's511', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Blood gas sample — ABG',               source: 'Order o8', hour: 19, minute: 0, duration: 15, status: 'new',          label: '' },

  // ── William Fletcher (P-8806) ── Type 2 DM
  { id: 's601', patient: 'William Fletcher', pid: 'P-8806', task: 'Blood glucose check — capillary',      source: 'Order o10', hour: 7,  minute: 0, duration: 5,  status: 'completed',  label: '' },
  { id: 's602', patient: 'William Fletcher', pid: 'P-8806', task: 'Blood glucose check — capillary',      source: 'Order o10', hour: 11, minute: 0, duration: 5,  status: 'completed',  label: '' },
  { id: 's603', patient: 'William Fletcher', pid: 'P-8806', task: 'Blood glucose check — capillary',      source: 'Order o10', hour: 17, minute: 0, duration: 5,  status: 'new',         label: '' },
  { id: 's604', patient: 'William Fletcher', pid: 'P-8806', task: 'Blood glucose check — capillary',      source: 'Order o10', hour: 21, minute: 0, duration: 5,  status: 'new',         label: '' },
  { id: 's605', patient: 'William Fletcher', pid: 'P-8806', task: 'Administer insulin — sliding scale',   source: 'Order o11', hour: 8,  minute: 0, duration: 10, status: 'completed',  label: '' },
  { id: 's606', patient: 'William Fletcher', pid: 'P-8806', task: 'Administer insulin — sliding scale',   source: 'Order o11', hour: 13, minute: 0, duration: 10, status: 'in-progress', label: '' },
  { id: 's607', patient: 'William Fletcher', pid: 'P-8806', task: 'Administer insulin — sliding scale',   source: 'Order o11', hour: 21, minute: 0, duration: 10, status: 'new',         label: '' },
  { id: 's608', patient: 'William Fletcher', pid: 'P-8806', task: 'Nutrition observation — meal intake',  source: 'Order o11', hour: 8,  minute: 0, duration: 10, status: 'completed',  label: '' },
  { id: 's609', patient: 'William Fletcher', pid: 'P-8806', task: 'Nutrition observation — meal intake',  source: 'Order o11', hour: 13, minute: 0, duration: 10, status: 'in-progress', label: '' },
  { id: 's610', patient: 'William Fletcher', pid: 'P-8806', task: 'Nutrition observation — meal intake',  source: 'Order o11', hour: 18, minute: 0, duration: 10, status: 'new',         label: '' },

  // ── If-needed / PRN tasks ──
  // Margaret Collins (P-8801)
  { id: 'si101', patient: 'Margaret Collins', pid: 'P-8801', task: 'Rescue analgesia — IV morphine 2mg PRN',          source: 'Order o1',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  { id: 'si102', patient: 'Margaret Collins', pid: 'P-8801', task: 'Wound drain removal — if output <20ml/4h',        source: 'Order o1',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  // James Harrington (P-8802)
  { id: 'si201', patient: 'James Harrington', pid: 'P-8802', task: 'Supplemental O₂ increase — if SpO₂ <90%',        source: 'Order o3',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  { id: 'si202', patient: 'James Harrington', pid: 'P-8802', task: 'Notify cardiologist — new arrhythmia or chest pain', source: 'Order o3', hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  // Patricia Walsh (P-8803)
  { id: 'si301', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Wound inspection and dressing',                   source: 'Order o5',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  { id: 'si302', patient: 'Patricia Walsh',   pid: 'P-8803', task: 'Rescue analgesia — oral tramadol 50mg PRN',       source: 'Order o5',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  // Robert Nolan (P-8804)
  { id: 'si401', patient: 'Robert Nolan',     pid: 'P-8804', task: 'Photograph and measure wound',                    source: 'Order o6',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  { id: 'si402', patient: 'Robert Nolan',     pid: 'P-8804', task: 'Additional wound swab — if signs of infection',   source: 'Order o6',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  // Dorothy Simmons (P-8805)
  { id: 'si501', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Extra nebuliser — if wheeze or SpO₂ drops',       source: 'Order o8',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  { id: 'si502', patient: 'Dorothy Simmons',  pid: 'P-8805', task: 'Increase O₂ flow — if SpO₂ persistently <88%',   source: 'Order o8',  hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  // William Fletcher (P-8806)
  { id: 'si601', patient: 'William Fletcher', pid: 'P-8806', task: 'Hypoglycaemia protocol — if glucose <4 mmol/L',   source: 'Order o10', hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
  { id: 'si602', patient: 'William Fletcher', pid: 'P-8806', task: 'Hyperglycaemia review — if glucose >14 mmol/L',   source: 'Order o10', hour: 0, minute: 0, duration: 0, status: 'new', label: '', ifNeeded: true },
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
        status:     'new' as const,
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
    const preserved = existingDetail.tasks.filter(t => t.status !== 'new');
    const edited = result.tasks.map(t => ({
      name:       t.name,
      freq:       t.schedFreqOverride ?? 'Once',
      schedTimes: t.schedTimeOverride ? [t.schedTimeOverride] : [],
      status:     'new' as const,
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
