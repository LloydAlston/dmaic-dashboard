/**
 * app.js — DMAIC Process Improvement Dashboard
 * Vanilla JS dashboard for tracking Six Sigma process improvement.
 */

'use strict';

// State management with localStorage persistence
let defects = JSON.parse(localStorage.getItem('dmaic_defects')) || [...SEED_DEFECTS];
let actions = JSON.parse(localStorage.getItem('dmaic_actions')) || [...SEED_ACTIONS];
let idC     = { d: defects.length, a: actions.length };
const charts = {};

function saveState() {
  localStorage.setItem('dmaic_defects', JSON.stringify(defects));
  localStorage.setItem('dmaic_actions', JSON.stringify(actions));
}

// Navigation and routing
function switchTab(name) {
  const order = ['overview', 'defects', 'pareto', 'control', 'actions'];
  document.querySelectorAll('.tab').forEach((t, i) => {
    const active = order[i] === name;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active);
  });
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');

  const renderers = {
    overview: renderOverview,
    defects:  renderDefects,
    pareto:   renderPareto,
    control:  renderControl,
    actions:  renderActions,
  };
  renderers[name]?.();
}

// Calculations and helpers
function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stddev(arr) {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((s, v) => s + Math.pow(v - m, 2), 0) / arr.length);
}

function cpk(arr, usl, lsl) {
  const m = mean(arr);
  const s = stddev(arr);
  return Math.min((usl - m) / (3 * s), (m - lsl) / (3 * s));
}

function pad(n) { return String(n).padStart(3, '0'); }

function phaseClass(p) {
  return { Define:'b-define', Measure:'b-measure', Analyze:'b-analyze', Improve:'b-improve', Control:'b-control' }[p] || '';
}

function statusClass(s) {
  return { Done:'b-done', 'In Progress':'b-progress', Open:'b-open' }[s] || '';
}

function sevClass(s) {
  return { Critical:'b-critical', High:'b-high', Medium:'b-medium', Low:'b-low' }[s] || '';
}

// Overview rendering
function renderOverview() {
  const total    = defects.length;
  const critical = defects.filter(d => d.sev === 'Critical').length;
  const done     = actions.filter(a => a.status === 'Done').length;
  const ck       = cpk(MEASUREMENTS, USL, LSL);
  const ckColor  = ck >= 1.33 ? '#1D9E75' : ck >= 1 ? '#BA7517' : '#E24B4A';
  const ckLabel  = ck >= 1.33 ? 'Capable' : ck >= 1 ? 'Marginal' : 'Incapable';

  document.getElementById('kpi-grid').innerHTML = `
    <div class="mc">
      <div class="mc-label">Total defects</div>
      <div class="mc-val">${total}</div>
      <div class="mc-sub">All categories</div>
    </div>
    <div class="mc">
      <div class="mc-label">Critical</div>
      <div class="mc-val danger">${critical}</div>
      <div class="mc-sub">Immediate action</div>
    </div>
    <div class="mc">
      <div class="mc-label">DMAIC actions</div>
      <div class="mc-val">${done}/${actions.length}</div>
      <div class="mc-sub">Completed</div>
    </div>
    <div class="mc">
      <div class="mc-label">Process Cpk</div>
      <div class="mc-val" style="color:${ckColor}">${ck.toFixed(2)}</div>
      <div class="mc-sub">${ckLabel}</div>
    </div>
  `;

  // Phase progress bars
  const phases = ['Define', 'Measure', 'Analyze', 'Improve', 'Control'];
  document.getElementById('phase-bars').innerHTML = phases.map(p => {
    const pacts = actions.filter(a => a.phase === p);
    const pct   = pacts.length ? Math.round((pacts.filter(a => a.status === 'Done').length / pacts.length) * 100) : 0;
    return `
      <div class="bar-row">
        <div class="bar-label">${p}</div>
        <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
        <div class="bar-val">${pct}%</div>
      </div>`;
  }).join('');

  // Cpk gauge
  document.getElementById('cpk-gauge').innerHTML = `
    <div class="cpk-num" style="color:${ckColor}">${ck.toFixed(2)}</div>
    <div class="cpk-label">${ck >= 1.33 ? 'Process is capable (Cpk ≥ 1.33)' : ck >= 1 ? 'Marginal — improvement needed' : 'Below capability threshold'}</div>
    <div class="cpk-spec">USL ${USL} · LSL ${LSL} · Target ${TARGET}</div>
  `;

  // Weekly defect bar chart
  if (charts.week) charts.week.destroy();
  charts.week = new Chart(document.getElementById('weekChart'), {
    type: 'bar',
    data: {
      labels: WEEKLY_DEFECTS.map((_, i) => `Wk ${i + 1}`),
      datasets: [{ label: 'Defects', data: WEEKLY_DEFECTS, backgroundColor: '#9FE1CB', borderRadius: 3 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, grid: { color: 'rgba(128,128,128,0.08)' } },
        x: { grid: { display: false }, ticks: { autoSkip: false } },
      },
    },
  });
}

// Defect log management
function renderDefects() {
  const q        = (document.getElementById('def-search')?.value || '').toLowerCase();
  const filtered = defects.filter(d =>
    !q || d.cat.toLowerCase().includes(q) ||
    d.desc.toLowerCase().includes(q) ||
    d.step.toLowerCase().includes(q)
  );

  document.getElementById('defects-body').innerHTML = filtered.length
    ? filtered.map(d => `
      <tr>
        <td style="font-size:11px;color:var(--gray-muted)">${d.id}</td>
        <td><span class="badge ${sevClass(d.sev)}">${d.cat}</span></td>
        <td title="${d.desc}" style="color:var(--gray-muted)">${d.desc}</td>
        <td style="font-size:12px">${d.step}</td>
        <td><span class="badge ${sevClass(d.sev)}">${d.sev}</span></td>
        <td style="font-size:12px;color:var(--gray-muted)">${d.date}</td>
        <td>
          <button class="icon-btn" onclick="deleteDefect('${d.id}')" aria-label="Delete defect ${d.id}">✕</button>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="7"><div class="empty-state">No defects match the current filter.</div></td></tr>';
}

function deleteDefect(id) {
  if (confirm(`Delete defect ${id}?`)) {
    defects = defects.filter(d => d.id !== id);
    saveState();
    renderDefects();
  }
}

// Pareto analysis rendering
function renderPareto() {
  const counts = {};
  defects.forEach(d => { counts[d.cat] = (counts[d.cat] || 0) + 1; });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const total  = sorted.reduce((s, [, v]) => s + v, 0);

  let cum = 0;
  const cumPct = sorted.map(([, v]) => { cum += v; return Math.round((cum / total) * 100); });

  if (charts.pareto) charts.pareto.destroy();
  charts.pareto = new Chart(document.getElementById('paretoChart'), {
    type: 'bar',
    data: {
      labels: sorted.map(([k]) => k),
      datasets: [
        {
          type: 'bar', label: 'Count', data: sorted.map(([, v]) => v),
          backgroundColor: '#5DCAA5', borderRadius: 3, yAxisID: 'y',
        },
        {
          type: 'line', label: 'Cumulative %', data: cumPct,
          borderColor: '#BA7517', backgroundColor: 'transparent',
          borderWidth: 2, pointRadius: 4, pointBackgroundColor: '#BA7517',
          yAxisID: 'y2', tension: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y:  { beginAtZero: true, grid: { color: 'rgba(128,128,128,0.08)' } },
        y2: { position: 'right', min: 0, max: 100, grid: { display: false }, ticks: { callback: v => v + '%' } },
        x:  { grid: { display: false } },
      },
    },
  });

  // Vital few (≥10 % of total)
  document.getElementById('vital-few').innerHTML = sorted
    .filter(([, v]) => v / total >= 0.1)
    .map(([cat, cnt]) => `
      <div class="bar-row">
        <div class="bar-label">${cat}</div>
        <div class="bar-bg"><div class="bar-fill" style="width:${Math.round((cnt / total) * 100)}%"></div></div>
        <div class="bar-val">${cnt}</div>
      </div>`)
    .join('');
}

// Statistical Process Control (SPC) logic
function renderControl() {
  const m = mean(MEASUREMENTS);
  
  // Calculate Average Moving Range (AMR) for Individual chart limits
  let sumMR = 0;
  for (let i = 1; i < MEASUREMENTS.length; i++) {
    sumMR += Math.abs(MEASUREMENTS[i] - MEASUREMENTS[i-1]);
  }
  const amr = sumMR / (MEASUREMENTS.length - 1);
  
  // 3-sigma limits: Xbar +/- (3/d2) * AMR. For n=2, d2 = 1.128, so 3/d2 = 2.66
  const ucl = m + (2.66 * amr);
  const lcl = m - (2.66 * amr);

  document.getElementById('ctrl-mean').textContent = m.toFixed(3);
  document.getElementById('ctrl-ucl').textContent  = ucl.toFixed(3);
  document.getElementById('ctrl-lcl').textContent  = lcl.toFixed(3);

  const ooc = MEASUREMENTS.map(v => (v > ucl || v < lcl) ? v : null);

  if (charts.ctrl) charts.ctrl.destroy();
  charts.ctrl = new Chart(document.getElementById('controlChart'), {
    type: 'line',
    data: {
      labels: MEASUREMENTS.map((_, i) => `S${i + 1}`),
      datasets: [
        { label: 'Measurement', data: MEASUREMENTS, borderColor: '#378ADD', backgroundColor: 'transparent', borderWidth: 1.5, pointRadius: 3, pointBackgroundColor: '#378ADD', tension: 0 },
        { label: 'Out of control', data: ooc, borderColor: 'transparent', backgroundColor: 'transparent', pointRadius: 6, pointBackgroundColor: '#E24B4A', tension: 0 },
        { label: 'UCL', data: Array(MEASUREMENTS.length).fill(ucl), borderColor: '#E24B4A', borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0, tension: 0 },
        { label: 'Mean', data: Array(MEASUREMENTS.length).fill(m),   borderColor: '#1D9E75', borderDash: [3, 3], borderWidth: 1.5, pointRadius: 0, tension: 0 },
        { label: 'LCL', data: Array(MEASUREMENTS.length).fill(lcl), borderColor: '#185FA5', borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0, tension: 0 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: 'rgba(128,128,128,0.08)' } },
        x: { grid: { display: false }, ticks: { autoSkip: true, maxTicksLimit: 12 } },
      },
    },
  });
}

// Action tracker management
function renderActions() {
  const phase    = document.getElementById('phase-filter')?.value || '';
  const filtered = actions.filter(a => !phase || a.phase === phase);

  document.getElementById('actions-body').innerHTML = filtered.length
    ? filtered.map(a => `
      <tr>
        <td><span class="badge ${phaseClass(a.phase)}">${a.phase}</span></td>
        <td style="color:var(--gray-muted);white-space:normal;max-width:none">${a.action}</td>
        <td style="font-size:12px">${a.owner}</td>
        <td style="font-size:12px;color:var(--gray-muted)">${a.due}</td>
        <td><span class="badge ${statusClass(a.status)}">${a.status}</span></td>
        <td>
          <button class="icon-btn" onclick="cycleStatus('${a.id}')" aria-label="Cycle status for ${a.id}" title="Cycle status">↻</button>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="6"><div class="empty-state">No actions for this filter.</div></td></tr>';
}

function cycleStatus(id) {
  const order = ['Open', 'In Progress', 'Done'];
  const a = actions.find(x => x.id === id);
  if (a) { 
    a.status = order[(order.indexOf(a.status) + 1) % order.length]; 
    saveState();
    renderActions(); 
  }
}

// UI Modals
function openModal(type) {
  const root = document.getElementById('modal-root');

  if (type === 'defect') {
    root.innerHTML = `
      <div class="modal-overlay" onclick="handleOverlayClick(event)">
        <div class="modal">
          <h3>Log defect</h3>
          <div class="fr">
            <label>Category</label>
            <select id="m-cat">
              <option>Dimensional</option><option>Surface</option>
              <option>Visual</option><option>Electrical</option>
            </select>
          </div>
          <div class="fr">
            <label>Description</label>
            <textarea id="m-desc" placeholder="Describe the defect observed…"></textarea>
          </div>
          <div class="fr">
            <label>Process step</label>
            <select id="m-step">
              <option>Forming</option><option>Machining</option><option>Assembly</option>
              <option>Welding</option><option>Finishing</option><option>Testing</option>
            </select>
          </div>
          <div class="fr">
            <label>Severity</label>
            <select id="m-sev">
              <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
            </select>
          </div>
          <div class="fr">
            <label>Date</label>
            <input type="date" id="m-date" value="${new Date().toISOString().split('T')[0]}">
          </div>
          <div class="modal-btns">
            <button class="btn-sec" onclick="closeModal()">Cancel</button>
            <button class="btn-pri" onclick="saveDefect()">Log defect</button>
          </div>
        </div>
      </div>`;
  } else {
    root.innerHTML = `
      <div class="modal-overlay" onclick="handleOverlayClick(event)">
        <div class="modal">
          <h3>Add action</h3>
          <div class="fr">
            <label>Phase</label>
            <select id="m-phase">
              <option>Define</option><option>Measure</option><option>Analyze</option>
              <option>Improve</option><option>Control</option>
            </select>
          </div>
          <div class="fr">
            <label>Action description</label>
            <textarea id="m-action" placeholder="Describe the improvement action…"></textarea>
          </div>
          <div class="fr">
            <label>Owner</label>
            <input type="text" id="m-owner" value="Lloyd D.">
          </div>
          <div class="fr">
            <label>Due date</label>
            <input type="date" id="m-due" value="${new Date().toISOString().split('T')[0]}">
          </div>
          <div class="modal-btns">
            <button class="btn-sec" onclick="closeModal()">Cancel</button>
            <button class="btn-pri" onclick="saveAction()">Add action</button>
          </div>
        </div>
      </div>`;
  }
}

function handleOverlayClick(e) {
  if (e.target.classList.contains('modal-overlay')) closeModal();
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function saveDefect() {
  idC.d++;
  defects.unshift({
    id:   `D-${pad(idC.d)}`,
    cat:  document.getElementById('m-cat').value,
    desc: document.getElementById('m-desc').value || 'No description',
    step: document.getElementById('m-step').value,
    sev:  document.getElementById('m-sev').value,
    date: document.getElementById('m-date').value,
  });
  closeModal();
  saveState();
  renderDefects();
}

function saveAction() {
  idC.a++;
  actions.push({
    id:     `A-${pad(idC.a)}`,
    phase:  document.getElementById('m-phase').value,
    action: document.getElementById('m-action').value || 'New action',
    owner:  document.getElementById('m-owner').value,
    due:    document.getElementById('m-due').value,
    status: 'Open',
  });
  closeModal();
  saveState();
  renderActions();
}

// Keyboard listeners
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// Initialization
renderOverview();
