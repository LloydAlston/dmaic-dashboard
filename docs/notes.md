# Project notes

## Why this project

During my Lean Six Sigma Green Belt certification I found myself tracking defects, root causes, and DMAIC actions across spreadsheets that quickly became unwieldy. This dashboard consolidates the core tools into a single interface:

- A **defect log** to replace ad-hoc spreadsheet rows
- A **Pareto chart** that updates automatically as defects are added
- A **control chart** with live UCL/LCL calculation instead of manual formula work
- An **action tracker** that maps tasks to DMAIC phases

## DMAIC phase notes

### Define
Key deliverables: project charter, SIPOC diagram, CTQs (Critical to Quality characteristics).
Actions A-001 and A-002 capture the scope definition and CTQ identification steps.

### Measure
Ran a Gauge R&R study to validate the measurement system before collecting baseline data.
25 samples collected at steady-state; stored in `MEASUREMENTS` array in `data.js`.

### Analyze
Fishbone (Ishikawa) diagram and 5-Why analysis pointed to two root causes:
1. Tooling wear in the forming step → Dimensional defects
2. Inconsistent weld parameters → Surface defects
These two categories account for ~58% of all logged defects (confirmed by Pareto).

### Improve
Pilot corrective action on the forming step underway (A-007).
Work instruction WI-042 revision C to be updated once pilot data is sufficient (A-008).

### Control
SPC control chart will be handed to the process owner as the ongoing monitoring tool.
Control plan to be documented before project close-out (A-010).

## Cpk interpretation

The current dataset gives Cpk ≈ 1.18 — marginal. The process is technically capable (Cpk > 1.00)
but does not yet meet the Six Sigma target of 1.67. The Improve phase actions are aimed at
reducing process variation to push Cpk above 1.33 as a first milestone.

## References

- Montgomery, D.C. (2020). *Introduction to Statistical Quality Control* (8th ed.). Wiley.
- Pyzdek, T. & Keller, P. (2018). *The Six Sigma Handbook* (5th ed.). McGraw-Hill.
- ASQ — https://asq.org/quality-resources/dmaic
