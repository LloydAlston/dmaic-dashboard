/**
 * data.js — seed data for the DMAIC dashboard
 *
 * Replace this data with your own process measurements and defect records.
 * All arrays are loaded by app.js on startup.
 */

// ── Defect records ────────────────────────────────────────────────────────────
// Fields: id, cat (category), desc, step (process step), sev (severity), date
const SEED_DEFECTS = [
  { id:'D-001', cat:'Dimensional', desc:'Wall thickness out of tolerance — unit 7',              step:'Forming',   sev:'High',     date:'2026-04-03' },
  { id:'D-002', cat:'Surface',     desc:'Micro-crack on bonded interface',                        step:'Assembly',  sev:'Critical', date:'2026-04-07' },
  { id:'D-003', cat:'Dimensional', desc:'Hole diameter deviation +0.12 mm',                       step:'Machining', sev:'Medium',   date:'2026-04-10' },
  { id:'D-004', cat:'Visual',      desc:'Discolouration on outer face — batch 3',                 step:'Finishing', sev:'Low',      date:'2026-04-14' },
  { id:'D-005', cat:'Surface',     desc:'Porosity detected in weld zone',                         step:'Welding',   sev:'High',     date:'2026-04-18' },
  { id:'D-006', cat:'Dimensional', desc:'Flange offset exceeds ±0.05 mm spec',                   step:'Forming',   sev:'High',     date:'2026-04-22' },
  { id:'D-007', cat:'Electrical',  desc:'Resistance drift 4.2 % above nominal',                  step:'Testing',   sev:'Medium',   date:'2026-04-25' },
  { id:'D-008', cat:'Surface',     desc:'Adhesive bleed on substrate edge',                       step:'Assembly',  sev:'Low',      date:'2026-05-02' },
  { id:'D-009', cat:'Dimensional', desc:'Shaft runout 0.08 mm vs 0.03 mm limit',                 step:'Machining', sev:'Critical', date:'2026-05-06' },
  { id:'D-010', cat:'Visual',      desc:'Scratches on protective coating',                        step:'Finishing', sev:'Low',      date:'2026-05-10' },
  { id:'D-011', cat:'Electrical',  desc:'Signal noise exceeds threshold during thermal test',    step:'Testing',   sev:'High',     date:'2026-05-15' },
  { id:'D-012', cat:'Surface',     desc:'Incomplete weld penetration — joint B',                 step:'Welding',   sev:'Critical', date:'2026-05-20' },
];

// ── DMAIC action items ────────────────────────────────────────────────────────
// Fields: id, phase, action, owner, due, status
const SEED_ACTIONS = [
  { id:'A-001', phase:'Define',   action:'Define project scope and SIPOC diagram',             owner:'Lloyd D.', due:'2026-04-10', status:'Done'        },
  { id:'A-002', phase:'Define',   action:'Identify process boundaries and CTQs',               owner:'Lloyd D.', due:'2026-04-15', status:'Done'        },
  { id:'A-003', phase:'Measure',  action:'Establish measurement system (GR&R study)',           owner:'Lloyd D.', due:'2026-04-28', status:'Done'        },
  { id:'A-004', phase:'Measure',  action:'Collect baseline process data — 30 samples',         owner:'Lloyd D.', due:'2026-05-05', status:'Done'        },
  { id:'A-005', phase:'Analyze',  action:'Root cause analysis — Fishbone / 5-Why',             owner:'Lloyd D.', due:'2026-05-20', status:'Done'        },
  { id:'A-006', phase:'Analyze',  action:'Pareto analysis of defect categories',               owner:'Lloyd D.', due:'2026-05-25', status:'In Progress' },
  { id:'A-007', phase:'Improve',  action:'Pilot corrective measure on forming step',           owner:'Lloyd D.', due:'2026-06-20', status:'Open'        },
  { id:'A-008', phase:'Improve',  action:'Update work instruction WI-042 revision C',         owner:'Lloyd D.', due:'2026-06-30', status:'Open'        },
  { id:'A-009', phase:'Control',  action:'Implement SPC control chart monitoring',             owner:'Lloyd D.', due:'2026-07-15', status:'Open'        },
  { id:'A-010', phase:'Control',  action:'Hand off to process owner with control plan',       owner:'Lloyd D.', due:'2026-07-31', status:'Open'        },
];

// ── Process measurements for SPC control chart ────────────────────────────────
// Replace with real measurements from your process (target: 15.00, USL: 15.10, LSL: 14.90)
const MEASUREMENTS = [
  14.98, 15.02, 15.01, 14.97, 15.04,
  15.06, 14.95, 15.08, 15.03, 15.00,
  14.96, 15.05, 15.09, 14.94, 15.02,
  15.01, 14.99, 15.07, 15.03, 15.00,
  14.98, 15.04, 15.02, 14.97, 15.06,
];

const USL = 15.10;   // upper spec limit
const LSL = 14.90;   // lower spec limit
const TARGET = 15.00;

// ── Weekly defect counts (for trend chart) ────────────────────────────────────
const WEEKLY_DEFECTS = [2, 3, 1, 4, 5, 3, 6, 4];
