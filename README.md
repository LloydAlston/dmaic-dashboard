# DMAIC Process Improvement Dashboard

A lightweight, vanilla JavaScript dashboard for tracking quality improvement projects using the **DMAIC** methodology (Define, Measure, Analyze, Improve, Control). 

Developed as a tool for Lean Six Sigma practitioners to replace ad-hoc spreadsheets with a functional, browser-based interface.

## Purpose & Learning

This project was built to automate the manual calculations (Cpk, Pareto, SPC) required during a **Lean Six Sigma Green Belt** certification. 

**Key outcomes:**
- **Statistical Accuracy**: Using the Individual-chart ($X\bar{-}mR$) logic ensures technically sound process monitoring.
- **DMAIC Discipline**: Mapping every action to a specific phase reinforces the structure of the improvement cycle.
- **Lightweight Tooling**: Demonstrates that professional-grade quality tools can be built with vanilla web technologies.

## Key Features

- **Defect Log**: Real-time logging of non-conformances with category and severity tracking.
- **Pareto Analysis**: Automatic calculation of "vital few" defect categories.
- **SPC Control Chart**: Individuals (X-mR) chart with limits calculated via **Average Moving Range (AMR)** for technically accurate process monitoring.
- **Action Tracker**: Phase-gate task management mapped to the DMAIC cycle.
- **Data Persistence**: State is maintained via `localStorage`, ensuring data survives page reloads.

## Technical Details

- **Core**: Vanilla HTML5, CSS3, ES6+ JavaScript.
- **Visuals**: [Chart.js 4.4](https://www.chartjs.org/) (loaded via CDN).
- **Architecture**: No build step or frameworks. Pure DOM-driven rendering.

## Setup

1. Clone or download the repository.
2. Open `index.html` in any modern web browser.

## Data Configuration

Configuration and seed data are located in `js/data.js`. Modify the `SEED_DEFECTS`, `SEED_ACTIONS`, and `MEASUREMENTS` arrays to match your specific process.

## License

MIT
