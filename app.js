function getTrainingDurationText() {
  const start = new Date(2026, 4, 1); // 1. maj 2026
  const now = new Date();
  const diffDays = Math.max(1, Math.floor((now - start) / 86400000));
  const weeks = Math.floor(diffDays / 7);
  const months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()) + (now.getDate() >= 15 ? 1 : 0);
  return `Začetek: Maj 2026 • ${months} mes. (${weeks} tednov)`;
}


let customBaselines = JSON.parse(localStorage.getItem('fitnes_baselines_v1') || 'null');
let baseSessionOffset = parseInt(localStorage.getItem('fitnes_base_sessions') || '0', 10);

function seedMay2026Milestones() {
  customBaselines = [
    { exId: 'u1', label: 'Chest-Supported Barbell Rows', startKg: 37.0, fallbackCur: 74.5, goalMin: 80.0, goalMax: 90.0 },
    { exId: 'l1', label: 'Romanian Deadlift (RDL)', startKg: 40.0, fallbackCur: 74.5, goalMin: 80.0, goalMax: 90.0 },
    { exId: 'u2', label: 'Single-Arm DB Rows', startKg: 13.5, fallbackCur: 31.3, goalMin: 28.0, goalMax: 32.0 },
    { exId: 'p2', label: 'Standing Barbell OHP', startKg: 27.5, fallbackCur: 37.5, goalMin: 45.0, goalMax: 50.0 },
    { exId: 'p1', label: 'Incline DB Bench Press', startKg: 13.5, fallbackCur: 21.5, goalMin: 25.0, goalMax: 28.0 },
    { exId: 'u3', label: 'DB Curls / Hammer Curls', startKg: 10.5, fallbackCur: 13.36, goalMin: 16.0, goalMax: 18.0 },
    { exId: 'p3', label: 'DB Lateral Raises', startKg: 5.5, fallbackCur: 8.0, goalMin: 10.0, goalMax: 12.0 },
    { exId: 'p4', label: 'Skull Crushers', startKg: 5.5, fallbackCur: 8.0, goalMin: 10.0, goalMax: 12.0 }
  ];
  baseSessionOffset = 150;
  localStorage.setItem('fitnes_baselines_v1', JSON.stringify(customBaselines));
  localStorage.setItem('fitnes_base_sessions', '150');
  renderHome();
}

let editingGoals = false;

function getLiveWeightForEx(exId, fallbackCur) {
  for (const d of Object.values(store.days || {})) {
    const found = (d.exercises || []).find(e => e.id === exId);
    if (found && found.weightKg > 0) return found.weightKg;
  }
  return fallbackCur;
}


let workoutLog = JSON.parse(localStorage.getItem('fitnes_log_v1') || '[]');
function saveLog() { localStorage.setItem('fitnes_log_v1', JSON.stringify(workoutLog)); }

function getWeekStart(d = new Date()) {
  const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = dt.getDay(); // 0=Sun, 1=Mon
  const diff = (day === 0 ? -6 : 1 - day);
  dt.setDate(dt.getDate() + diff);
  return dt.getTime();
}

function getThisWeekCounts() {
  const ws = getWeekStart();
  const counts = { PUSH: 0, PULL: 0, LEGS: 0, PAUSE: 0 };
  workoutLog.forEach(entry => {
    if (entry.ts >= ws && counts[entry.type] !== undefined) counts[entry.type]++;
  });
  return counts;
}

function isFirstExercisePrepped(dayKey) {
  const day = (store.days && store.days[dayKey]) || window.DEFAULT_FITNES.days[dayKey];
  const ex = day && day.exercises && day.exercises[0];
  if (!ex || ex.gearKey === 'bw') return true;
  const bState = getBarState(ex.gearKey);
  const load = computeLoad(ex.gearKey, ex.count, ex.weightKg, ex.microBag);
  if (!!load.micro !== !!bState.micro) return false;
  const keys = new Set(Object.keys(bState.plates || {}).concat(Object.keys(load.perSide || {})));
  for (const k of keys) {
    if ((bState.plates[k] || 0) !== (load.perSide[k] || 0)) return false;
  }
  return true;
}

function startSmartWorkout(dayKey) {
  activeDay = dayKey;
  prepIdx = 0;
  document.querySelectorAll('.day-btn').forEach(x => x.classList.toggle('active', x.dataset.day === dayKey));
  const banner = document.getElementById('sessionBanner');
  if (isFirstExercisePrepped(dayKey)) {
    if (banner) { banner.textContent = '✅ Oprema za prvo vajo je že pripravljena!'; banner.hidden = false; }
    switchTab('session');
  } else {
    if (banner) banner.hidden = true;
    switchTab('prep');
  }
}

function formatSlDate(d) {
  return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
}

function finishWorkout(type, daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const dateStr = formatSlDate(d);
  workoutLog.unshift({ ts: d.getTime(), date: dateStr, type });
  workoutLog.sort((a, b) => b.ts - a.ts);
  if (workoutLog.length > 120) workoutLog.length = 120;
  saveLog();
  if (type !== 'PAUSE') {
    sessionState = {};
    startTimer(0);
    if (gdocsCfg.scriptUrl) syncToGoogleDocs(true);
  }
  switchTab('home');
}

function renderHome() {
  const root = document.getElementById('homeStatsBox');
  if (!root) return;
  const c = getThisWeekCounts();
  const isMonday = new Date().getDay() === 1;
  const targets = { PUSH: 2, PULL: 2, LEGS: 1, PAUSE: 2 };
  const suggested = (isMonday && c.PAUSE < 2) ? 'PAUSE'
    : (['PUSH', 'PULL', 'LEGS'].find(k => c[k] < targets[k]) || 'PUSH');

  const totalWorkouts = baseSessionOffset + workoutLog.filter(x => x.type !== 'PAUSE').length;
  const recent = workoutLog.slice(0, 14);

  root.innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between;">
        <h2>Tedenski cikel (2× Push, 2× Pull, 1× Legs, 2× Pavza)</h2>
      </div>
      <div class="split-grid">
        <div class="split-pill ${c.PUSH >= 2 ? 'full' : ''}"><strong>PUSH</strong><div>${c.PUSH} / 2</div></div>
        <div class="split-pill ${c.PULL >= 2 ? 'full' : ''}"><strong>PULL</strong><div>${c.PULL} / 2</div></div>
        <div class="split-pill ${c.LEGS >= 1 ? 'full' : ''}"><strong>LEGS</strong><div>${c.LEGS} / 1</div></div>
        <div class="split-pill ${c.PAUSE >= 2 ? 'full' : ''}"><strong>PAVZA</strong><div>${c.PAUSE} / 2</div></div>
      </div>
      <div style="font-size:13px;color:#94a3b8;margin-top:2px;">
        Priporočilo za danes: <strong style="color:#38bdf8;">${suggested === 'PAUSE' ? '😴 Prost dan (Pavza)' : suggested}</strong>
      </div>
      <div class="row" style="flex-wrap:wrap;margin-top:4px;">
        <button type="button" class="btn-green" data-start="PUSH" style="flex:1;">▶ PUSH</button>
        <button type="button" class="btn-green" data-start="PULL" style="flex:1;">▶ PULL</button>
        <button type="button" class="btn-green" data-start="LEGS" style="flex:1;">▶ LEGS</button>
      </div>
      <div class="row" style="width:100%;">
        <button type="button" id="logPauseBtn" style="flex:1;">😴 Pavza danes (${c.PAUSE}/2)</button>
        <button type="button" id="logPauseYestBtn" style="flex:1;">😴 Pavza včeraj</button>
      </div>
    </div>

    <div class="card">
      <div class="row" style="justify-content:space-between;flex-wrap:wrap;">
        <div>
          <h2>🎯 Cilji (Maj 2027) & Napredek</h2>
          <div style="font-size:12px;color:#38bdf8;font-weight:700;margin-top:2px;">${getTrainingDurationText()}</div>
        </div>
        <div class="row">
          <span class="tag">~${totalWorkouts} treningov</span>
          ${customBaselines ? `<button type="button" id="toggleEditGoalsBtn" style="padding:3px 8px;font-size:11px;">${editingGoals ? 'Končaj' : 'Uredi cilje'}</button>` : ''}
        </div>
      </div>
      ${customBaselines ? customBaselines.map((b, idx) => {
        const cur = getLiveWeightForEx(b.exId, b.fallbackCur);
        const gMin = b.goalMin || +(b.startKg * 1.5).toFixed(1);
        const gMax = b.goalMax || gMin;
        const diff = +(cur - b.startKg).toFixed(2);
        const pct = Math.round((diff / Math.max(1, b.startKg)) * 100);
        const reached = cur >= gMin;
        const rem = +(gMin - cur).toFixed(2);
        const span = Math.max(1, gMin - b.startKg);
        const progPct = Math.min(100, Math.max(8, Math.round(((cur - b.startKg) / span) * 100)));
        if (editingGoals) {
          return `<div style="padding:6px 0;border-bottom:1px solid #21262d;font-size:12.5px;">
            <div style="font-weight:700;margin-bottom:4px;">${b.label} (zdaj ${cur} kg)</div>
            <div class="row">
              <span>Začetek:</span><input type="number" step="0.5" value="${b.startKg}" data-gidx="${idx}" data-gf="startKg">
              <span>Cilj min:</span><input type="number" step="0.5" value="${gMin}" data-gidx="${idx}" data-gf="goalMin">
              <span>max:</span><input type="number" step="0.5" value="${gMax}" data-gidx="${idx}" data-gf="goalMax">
            </div>
          </div>`;
        }
        return `<div style="padding:7px 0;border-bottom:1px solid #21262d;">
          <div class="row" style="justify-content:space-between;font-size:13px;">
            <strong>${b.label}</strong>
            <span style="color:#34d399;font-weight:800;">+${diff} kg (+${pct}%)</span>
          </div>
          <div class="row" style="justify-content:space-between;font-size:12px;color:#94a3b8;margin:2px 0 4px;">
            <span>${b.startKg} kg ➔ <strong style="color:#f8fafc;">${cur} kg</strong></span>
            <span>${reached ? `<strong style="color:#34d399;">✅ V cilju (${gMin}–${gMax} kg)!</strong>` : `Cilj: ${gMin}–${gMax} kg (še ${rem} kg)`}</span>
          </div>
          <div style="height:6px;background:#0d1117;border-radius:999px;overflow:hidden;">
            <div style="height:100%;width:${progPct}%;background:${reached ? '#10b981' : 'linear-gradient(90deg,#0284c7,#38bdf8)'};"></div>
          </div>
        </div>`;
      }).join('') : `<p style="font-size:12.5px;color:#94a3b8;">Primerjaj svojo začetno, trenutno in ciljno moč (Maj 2027) z vizualnimi stolpci napredka.</p><button type="button" id="seedMilestonesBtn" class="btn-blue">📥 Naloži zgodovino in cilje (Maj 2026 → Maj 2027)</button>`}
    </div>

    <div class="card">
      <div class="row" style="justify-content:space-between;">
        <h2>Zadnji dnevi (zadnjih 14)</h2>
        <span class="tag">Skupaj: ${totalWorkouts}</span>
      </div>
      ${recent.length ? recent.map((r, idx) => `<div class="hist-row" style="align-items:center;">
  <span>${r.type === 'PAUSE' ? '😴 Prost dan (Pavza)' : '🏋️ ' + r.type}</span>
  <div class="row">
    <span style="color:#94a3b8;">${r.date}</span>
    <button type="button" data-hback="${idx}" title="Premakni 1 dan nazaj" style="padding:2px 6px;font-size:11px;">-1d</button>
    <button type="button" data-hdel="${idx}" title="Izbriši" style="padding:2px 6px;font-size:11px;color:#fca5a5;">✕</button>
  </div>
</div>`).join('') : '<div style="font-size:13px;color:#94a3b8;">Še ni zabeleženih dni. Začni prvi trening zgoraj!</div>'}
    </div>`;

  root.querySelectorAll('button[data-start]').forEach(btn => {
    btn.onclick = () => startSmartWorkout(btn.dataset.start);
  });
  document.getElementById('logPauseBtn').onclick = () => finishWorkout('PAUSE', 0);
  document.getElementById('logPauseYestBtn').onclick = () => finishWorkout('PAUSE', 1);
  root.querySelectorAll('button[data-hback]').forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.hback, 10);
      const item = workoutLog[idx];
      if (!item) return;
      const dt = new Date(item.ts);
      dt.setDate(dt.getDate() - 1);
      item.ts = dt.getTime();
      item.date = formatSlDate(dt);
      workoutLog.sort((a, b) => b.ts - a.ts);
      saveLog(); renderHome();
    };
  });
  root.querySelectorAll('button[data-hdel]').forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.hdel, 10);
      workoutLog.splice(idx, 1);
      saveLog(); renderHome();
    };
  });
  const seedBtn = document.getElementById('seedMilestonesBtn');
  if (seedBtn) seedBtn.onclick = seedMay2026Milestones;
  const editGBtn = document.getElementById('toggleEditGoalsBtn');
  if (editGBtn) editGBtn.onclick = () => { editingGoals = !editingGoals; renderHome(); };
  root.querySelectorAll('input[data-gidx]').forEach(inp => {
    inp.onchange = () => {
      const idx = parseInt(inp.dataset.gidx, 10);
      customBaselines[idx][inp.dataset.gf] = parseFloat(inp.value) || 0;
      localStorage.setItem('fitnes_baselines_v1', JSON.stringify(customBaselines));
    };
  });
}

let activeRestTarget = null;
function getPrevReps(ex) {
  if (Array.isArray(ex.prevReps) && ex.prevReps.length > 0) return ex.prevReps;
  const n = Math.max(1, parseInt(ex.sets, 10) || 3);
  const base = parseInt(ex.minReps, 10) || 8;
  ex.prevReps = Array.from({ length: n }, () => base);
  return ex.prevReps;
}


let gdocsCfg = JSON.parse(localStorage.getItem('fitnes_gdocs_cfg') || 'null') || { scriptUrl: '', docId: '', docUrl: '', lastSync: '' };
function saveGdocsCfg() { localStorage.setItem('fitnes_gdocs_cfg', JSON.stringify(gdocsCfg)); }

async function syncToGoogleDocs(silent = false) {
  if (!gdocsCfg.scriptUrl) {
    if (!silent) alert('Najprej v zavihku Oprema prilepi svoj Google Apps Script URL.');
    return;
  }
  const btn = document.getElementById('syncGdocsBtn');
  if (btn) btn.textContent = '⏳ Sinhroniziram...';
  try {
    const daysPayload = {};
    Object.entries(store.days).forEach(([k, d]) => {
      daysPayload[k] = {
        cardio: d.cardio,
        exercises: d.exercises.map(ex => ({
          ...ex,
          formula: computeLoad(ex.gearKey, ex.count, ex.weightKg, ex.microBag).formula
        }))
      };
    });
    const res = await fetch(gdocsCfg.scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ docId: gdocsCfg.docId || '', days: daysPayload })
    });
    const data = await res.json();
    if (data && data.ok) {
      if (data.docId) gdocsCfg.docId = data.docId;
      if (data.docUrl) gdocsCfg.docUrl = data.docUrl;
      gdocsCfg.lastSync = data.syncedAt || new Date().toLocaleString('sl-SI');
      saveGdocsCfg();
      if (!silent) alert('Google Dokument uspešno posodobljen! (' + gdocsCfg.lastSync + ')');
      if (!document.getElementById('tab-gear').hidden) renderGear();
    } else if (!silent) {
      alert('Napaka pri sinhronizaciji: ' + (data?.error || 'Neznana napaka'));
    }
  } catch (e) {
    if (!silent) alert('Povezava ni uspela. Preveri Apps Script URL in dostop (Anyone).');
  } finally {
    if (btn) btn.textContent = '☁️ Sinhroniziraj Google Doc';
  }
}

let store = null;
try {
  const raw = JSON.parse(localStorage.getItem('fitnes_store_v2') || 'null');
  if (raw && raw.gear && raw.days && raw.days.PUSH) store = raw;
} catch (e) {}
if (!store) store = JSON.parse(JSON.stringify(window.DEFAULT_FITNES));
let activeDay = 'PUSH';
let prepIdx = 0;
let currentSetup = JSON.parse(localStorage.getItem('fitnes_cur_setup') || 'null') || { gearKey: 'none', plates: {} };
let sessionState = {};
let timerInt = null, timerRemain = 0, audioCtx = null;

let barStates = JSON.parse(localStorage.getItem('fitnes_bar_states_v1') || 'null') || {};
if (Object.keys(barStates).length === 0 && currentSetup && currentSetup.gearKey && currentSetup.gearKey !== 'none') {
  barStates[currentSetup.gearKey] = { plates: { ...(currentSetup.plates || {}) }, micro: !!currentSetup.micro };
}
function getBarState(gearKey) {
  return barStates[gearKey] || { plates: {}, micro: false };
}
function setBarState(gearKey, plates, micro) {
  barStates[gearKey] = { plates: { ...(plates || {}) }, micro: !!micro };
  currentSetup = { gearKey, plates: { ...(plates || {}) }, micro: !!micro };
  localStorage.setItem('fitnes_bar_states_v1', JSON.stringify(barStates));
  localStorage.setItem('fitnes_cur_setup', JSON.stringify(currentSetup));
}

function saveStore() {
  localStorage.setItem('fitnes_bar_states_v1', JSON.stringify(barStates));
  localStorage.setItem('fitnes_store_v2', JSON.stringify(store));
  localStorage.setItem('fitnes_cur_setup', JSON.stringify(currentSetup));
}

function beep(freqs = new Array(780, 1046), repeats = 3) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    for (let r = 0; r < repeats; r++) {
      const burstOffset = r * 0.55;
      freqs.forEach((f, i) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = i % 2 === 0 ? 'triangle' : 'square';
        o.frequency.value = f;
        const t0 = audioCtx.currentTime + burstOffset + i * 0.11;
        g.gain.setValueAtTime(0.36, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t0); o.stop(t0 + 0.16);
      });
    }
    navigator.vibrate?.(new Array(260, 120, 260, 120, 360));
  } catch (e) {}
}

function startTimer(sec, mode = 'rest', target = null) {
  clearInterval(timerInt);
  timerRemain = sec;
  activeRestTarget = (mode === 'rest') ? target : null;
  const pill = document.getElementById('timerPill');
  if (sec <= 0) {
    activeRestTarget = null;
    pill.className = 'timer-pill idle';
    pill.textContent = '⏱️ 00:00';
    if (!document.getElementById('tab-session').hidden) renderSession();
    return;
  }
  const draw = () => {
    const m = String(Math.floor(timerRemain / 60)).padStart(2, '0');
    const s = String(timerRemain % 60).padStart(2, '0');
    const txt = `${m}:${s}`;
    pill.textContent = (mode === 'cardio' ? '🚴 ' : '⏱️ ') + txt;
    const inlineEl = document.getElementById('inlineRestClock');
    if (inlineEl) inlineEl.textContent = txt;
  };
  pill.className = 'timer-pill run';
  draw();
  timerInt = setInterval(() => {
    timerRemain--;
    if (mode === 'cardio' && (timerRemain === 420 || timerRemain === 180)) beep(new Array(780, 980, 780));
    if (timerRemain <= 0) {
      clearInterval(timerInt);
      activeRestTarget = null;
      pill.className = 'timer-pill done';
      pill.textContent = '✅ ČAS!';
      beep(new Array(660, 880, 1046));
      if (!document.getElementById('tab-session').hidden) renderSession();
      return;
    }
    draw();
  }, 1000);
}

function findBarAndGroup(gearKey) {
  const entries = Object.entries(store.gear || {});
  for (const [gKey, g] of entries) {
    if (gKey === gearKey) return { group: g, bar: (g.bars && g.bars[0]) || { weight: 0 } };
    const foundBar = (g.bars || []).find(b => b.id === gearKey);
    if (foundBar) return { group: g, bar: foundBar };
  }
  const firstGroup = entries.length ? entries[0][1] : { plates: [], bars: [] };
  return { group: firstGroup, bar: (firstGroup.bars && firstGroup.bars[0]) || { weight: 0 } };
}

function getGroupKeyForBar(gearKey) {
  for (const [gKey, g] of Object.entries(store.gear || {})) {
    if (gKey === gearKey || (g.bars || []).some(b => b.id === gearKey)) return gKey;
  }
  return null;
}

function getReservedPlatesForOtherBars(targetGearKey, dayExercises, upToIdx) {
  const targetGroup = getGroupKeyForBar(targetGearKey);
  if (!targetGroup) return {};
  const reserved = {};
  // Najprej preštej plošče na ostalih palicah iste skupine, ki se uporabljajo v tem dnevu pred trenutno vajo
  const usedInDay = {};
  for (let i = 0; i < upToIdx; i++) {
    const prevEx = dayExercises[i];
    if (!prevEx || prevEx.gearKey === 'bw' || prevEx.gearKey === targetGearKey) continue;
    if (getGroupKeyForBar(prevEx.gearKey) !== targetGroup) continue;
    const prevLoad = computeLoad(prevEx.gearKey, prevEx.count, prevEx.weightKg, prevEx.microBag, usedInDay);
    usedInDay[prevEx.gearKey] = prevLoad;
  }
  Object.values(usedInDay).forEach(ld => {
    Object.entries(ld.perSide || {}).forEach(([w, pairsPerItem]) => {
      reserved[w] = (reserved[w] || 0) + pairsPerItem * 2 * (ld.count || 1);
    });
  });
  return reserved;
}

function computeLoad(gearKey, count, targetKg, allowMicro, reservedMap = {}) {
  if (gearKey === 'bw') return { actual: 0, micro: 0, perSide: {}, count: 1, formula: 'Bodyweight' };
  const { group, bar } = findBarAndGroup(gearKey);
  const barW = bar ? bar.weight : 0;
  const pool = JSON.parse(JSON.stringify(group.plates || [])).sort((a, b) => b.weight - a.weight);
  const microWeight = (group.microBags && group.microBags[0]) ? group.microBags[0].weight : 0;
  const microAdd = (allowMicro && microWeight > 0) ? microWeight : 0;
  let rem = Math.max(0, (targetKg - barW - microAdd) / 2);
  const perSide = {};
  for (const p of pool) {
    const availQty = Math.max(0, p.qty - (reservedMap[p.weight] || 0));
    const maxPairs = Math.floor(availQty / (2 * count));
    const take = Math.min(maxPairs, Math.floor((rem + 1e-6) / p.weight));
    if (take > 0) { perSide[p.weight] = take; rem = Math.max(0, rem - take * p.weight); }
  }
  const actual = +(barW + microAdd + Object.entries(perSide).reduce((s, [w, q]) => s + parseFloat(w) * q * 2, 0)).toFixed(2);
  const parts = Object.entries(perSide).sort((a, b) => b[0] - a[0]).map(([w, q]) => q > 1 ? `${q}×(${w})` : `${w}`);
  const formula = (parts.length ? parts.join('+') + '+' : '') + `bar${microAdd ? `+${microAdd}kg` : ''} = ${actual}kg`;
  return { actual, micro: microAdd, perSide, count, formula };
}

function suggestNextStep(ex) {
  if (ex.gearKey === 'bw') return 0;
  const cur = computeLoad(ex.gearKey, ex.count, ex.weightKg, ex.microBag);
  for (let probe = +(cur.actual + 0.25).toFixed(2); probe <= cur.actual + 5.0; probe = +(probe + 0.25).toFixed(2)) {
    const cand = computeLoad(ex.gearKey, ex.count, probe, false);
    if (cand.actual > cur.actual + 0.05) return cand.actual;
  }
  return +(cur.actual + 1.0).toFixed(2);
}

function buildOrderedPlateDiff(curPlates, targetPlates) {
  // Predpostavimo, da so plošče na palici zložene standardno: največje znotraj, najmanjše zunaj.
  // Najti moramo skupno notranje jedro plošč, ki ostane nedotaknjeno!
  const allW = Array.from(new Set(Object.keys(curPlates || {}).concat(Object.keys(targetPlates || {})).map(Number))).sort((a, b) => b - a);
  const keep = [];
  const toRemove = [];
  const toAdd = [];
  let coreBroken = false;

  for (const w of allW) {
    const c = (curPlates && curPlates[w]) || 0;
    const t = (targetPlates && targetPlates[w]) || 0;
    if (!coreBroken && c === t) {
      if (c > 0) keep.push({ w, q: c });
    } else if (!coreBroken && c > 0 && t > 0) {
      const common = Math.min(c, t);
      keep.push({ w, q: common });
      if (c > common) toRemove.push({ w, q: c - common });
      if (t > common) toAdd.push({ w, q: t - common });
      coreBroken = true;
    } else {
      coreBroken = true;
      if (c > 0) toRemove.push({ w, q: c });
      if (t > 0) toAdd.push({ w, q: t });
    }
  }

  // Snemamo od ZUNAJ navznoter (od najmanjše plošče proti večji)
  toRemove.sort((a, b) => a.w - b.w);
  // Natikamo od ZNOTRAJ navzven (od največje plošče proti manjši)
  toAdd.sort((a, b) => b.w - a.w);

  const lines = [];
  keep.forEach(x => lines.push(`<div class="keep-line">= Pusti znotraj: ${x.q}× ${x.w} kg na vsaki strani</div>`));
  toRemove.forEach(x => lines.push(`<div class="rem-line">- Najprej snemi (od zunaj): ${x.q}× ${x.w} kg z vsake strani</div>`));
  toAdd.forEach(x => lines.push(`<div class="add-line">+ Nato natakni: ${x.q}× ${x.w} kg na vsako stran</div>`));
  return lines;
}

function renderPrep() {
  const day = (store.days && store.days[activeDay]) || window.DEFAULT_FITNES.days[activeDay];
  if (prepIdx >= day.exercises.length) prepIdx = 0;
  const ex = day.exercises[prepIdx];
  const maxedLast = getPrevReps(ex).every(r => r >= ex.maxReps);
  const reserved = getReservedPlatesForOtherBars(ex.gearKey, day.exercises || [], prepIdx);
  const nextKg = suggestNextStep(ex);
  const load = computeLoad(ex.gearKey, ex.count, ex.weightKg, ex.microBag, reserved);

  const bState = getBarState(ex.gearKey);
  const barInfo = findBarAndGroup(ex.gearKey).bar;
  const barTitle = ex.gearKey === 'bw' ? 'Lastna teža' : `${barInfo?.name || ex.gearKey} (${barInfo?.weight || 0} kg)`;

  const diffLines = [];
  if (ex.gearKey === 'bw') {
    diffLines.push('<div class="add-line">✅ Brez uteži (lastna teža)</div>');
  } else {
    diffLines.push(...buildOrderedPlateDiff(bState.plates, load.perSide));
    if (load.micro && !bState.micro) diffLines.push('<div class="add-line">+ Dodaj 2× 180g vrečki vijakov (+0.36 kg)</div>');
    if (!load.micro && bState.micro) diffLines.push('<div class="rem-line">- Odstrani vrečki vijakov (0.36 kg)</div>');
    if (!diffLines.some(l => l.includes('add-line') || l.includes('rem-line'))) {
      diffLines.unshift('<div class="add-line" style="font-size:14.5px;margin-bottom:4px;">✅ Že pripravljeno — ničesar ni treba spreminjati!</div>');
    }
  }

  const curPlatesTxt = Object.entries(bState.plates || {})
    .filter(([, q]) => q > 0)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([w, q]) => `${q}× ${w} kg`)
    .join(' + ') || 'samo prazna palica';

  const box = document.getElementById('prepBox');
  box.innerHTML = `
    <div class="row" style="justify-content:space-between;background:#0d1117;border:1px solid #30363d;border-radius:9px;padding:7px 10px;font-size:12.5px;">
      <span style="color:#94a3b8;">Trenutno na <strong style="color:#38bdf8;">${barTitle}</strong>:<br><strong style="color:#f8fafc;">${ex.gearKey === 'bw' ? 'Brez opreme' : curPlatesTxt + (bState.micro ? ' + vrečki' : '')}</strong></span>
      ${ex.gearKey !== 'bw' ? '<button type="button" id="resetCurSetupBtn" style="padding:4px 8px;font-size:11px;">Pospravljeno</button>' : ''}
    </div>
    <div class="row" style="justify-content:space-between;"><span class="tag">Vaja ${prepIdx + 1} / ${day.exercises.length}</span><span class="tag">${ex.sets} × ${ex.minReps}–${ex.maxReps}</span></div>
    <h2>${ex.name}</h2>
    <div class="meta"><span>Zadnjič: <strong>${getPrevReps(ex).join(', ')}</strong></span><span>•</span><span>${load.formula}</span></div>
    ${maxedLast && ex.gearKey !== 'bw' ? `<div class="diff-box" style="border-color:#10b981;"><div style="color:#34d399;font-weight:800;margin-bottom:6px;">⬆️ Zadnjič si dosegel vse ponovitve (${getPrevReps(ex).join('/')})!</div><button type="button" class="btn-green" id="bumpWeightBtn">Povišaj na ${nextKg} kg (min. korak${ex.microBag ? ', brez vrečk' : ''})</button></div>` : ''}
    <div class="diff-box"><div style="font-weight:800;margin-bottom:4px;">Koraki priprave (od zunaj navznoter):</div>${diffLines.join('')}</div>
    <div class="row"><button type="button" id="prevPrepBtn">◀ Nazaj</button><button type="button" class="btn-blue" id="confirmPrepBtn" style="flex:1;">Pripravljeno ➔ Naslednja</button></div>
    <button type="button" class="btn-green" id="goSessionBtn">▶ Začni trening zdaj</button>`;

  const bump = document.getElementById('bumpWeightBtn');
  if (bump) bump.onclick = () => {
    ex.weightKg = nextKg; ex.justBumped = true; if (ex.microBag) ex.microBag = false;
    const d = new Date();
    ex.note = `Added ${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getFullYear()).slice(-2)} -> ${nextKg}kg`;
    saveStore(); renderPrep();
  };
  const rstBtn = document.getElementById('resetCurSetupBtn');
  if (rstBtn) rstBtn.onclick = () => { setBarState(ex.gearKey, {}, false); renderPrep(); };
  document.getElementById('prevPrepBtn').onclick = () => { prepIdx = Math.max(0, prepIdx - 1); renderPrep(); };
  document.getElementById('confirmPrepBtn').onclick = () => {
    setBarState(ex.gearKey, load.perSide, load.micro);
    if (prepIdx < day.exercises.length - 1) { prepIdx++; renderPrep(); } else switchTab('session');
  };
  document.getElementById('goSessionBtn').onclick = () => {
    setBarState(ex.gearKey, load.perSide, load.micro);
    switchTab('session');
  };
}

function renderSession() {
  const day = (store.days && store.days[activeDay]) || window.DEFAULT_FITNES.days[activeDay] || { exercises: [], cardio: { name: '10 min bike', minutes: 10 } }; const box = document.getElementById('sessionBox');
  box.innerHTML = '';
  (day.exercises || []).forEach((ex, exIdx) => {
    if (!sessionState[ex.id]) sessionState[ex.id] = getPrevReps(ex).map(r => ({ reps: r, done: false }));
    const reserved = getReservedPlatesForOtherBars(ex.gearKey, day.exercises || [], exIdx);
    const load = computeLoad(ex.gearKey, ex.count, ex.weightKg, ex.microBag, reserved);
    const card = document.createElement('div'); card.className = 'card';
    const firstUndoneIdx = sessionState[ex.id].findIndex(s => !s.done);
    card.innerHTML = `<h2>${ex.name}</h2><div class="meta"><span class="tag">${load.formula}</span><span class="tag">Pavza: ${ex.restSec ? (ex.restSec/60)+' min' : '0 min'}</span></div>` +
      sessionState[ex.id].map((s, idx) => {
        const isRestingHere = activeRestTarget && activeRestTarget.exId === ex.id && activeRestTarget.setIdx === idx && timerRemain > 0;
        const isNextFocus = !s.done && idx === firstUndoneIdx;
        if (isRestingHere) {
          const m = String(Math.floor(timerRemain / 60)).padStart(2, '0');
          const secStr = String(timerRemain % 60).padStart(2, '0');
          return `<div class="set-ctrl active-next"><div class="inline-rest"><span>⏳ Pavza pred Serijo ${idx + 1}: <strong id="inlineRestClock">${m}:${secStr}</strong></span><button type="button" data-act="skip" data-i="${idx}" style="padding:4px 8px;font-size:12px;">Preskoči</button></div></div>`;
        }
        return `<div class="set-ctrl ${s.done ? 'done' : isNextFocus ? 'active-next' : ''}">
          <span>${isNextFocus ? '👉 ' : ''}Serija ${idx + 1} <small style="color:#94a3b8;">(prej ${getPrevReps(ex)[idx]})</small></span>
          <div class="row">
            <button type="button" data-act="dec" data-i="${idx}">-</button>
            <strong style="min-width:26px;text-align:center;">${s.reps}</strong>
            <button type="button" data-act="inc" data-i="${idx}">+</button>
            <button type="button" class="${s.done ? 'btn-green' : 'btn-blue'}" data-act="ok" data-i="${idx}">${s.done ? '✓' : 'Končaj'}</button>
          </div>
        </div>`;
      }).join('') +
      `<input type="text" value="${ex.note}" data-note="1" placeholder="Opomba...">`;
    card.querySelectorAll('button[data-act]').forEach(btn => {
      btn.onclick = () => {
        const i = parseInt(btn.dataset.i, 10), st = sessionState[ex.id][i];
        if (btn.dataset.act === 'skip') { startTimer(0); return; }
        if (btn.dataset.act === 'dec') st.reps = Math.max(1, st.reps - 1);
        if (btn.dataset.act === 'inc') st.reps++;
        if (btn.dataset.act === 'ok') {
          st.done = true;
          getPrevReps(ex)[i] = st.reps;
          if (ex.gearKey !== 'bw') {
            setBarState(ex.gearKey, load.perSide, load.micro);
          }
          if (i === 0 && ex.justBumped) {
            for (let k = 1; k < sessionState[ex.id].length; k++) {
              if (!sessionState[ex.id][k].done) {
                sessionState[ex.id][k].reps = st.reps;
                getPrevReps(ex)[k] = st.reps;
              }
            }
            ex.justBumped = false;
          }
          saveStore();
          if (ex.restSec > 0) {
            const nextSet = sessionState[ex.id].findIndex((x, k) => k > i && !x.done);
            const target = nextSet !== -1 ? { exId: ex.id, setIdx: nextSet } : (day.exercises[exIdx + 1] ? { exId: day.exercises[exIdx + 1].id, setIdx: 0 } : null);
            startTimer(ex.restSec, 'rest', target);
          }
        }
        renderSession();
      };
    });
    card.querySelector('input[data-note]').onchange = (e) => { ex.note = e.target.value; saveStore(); };
    box.appendChild(card);
  });
  const cCard = document.getElementById('cardioCard');
  const cardioKey = activeDay + '_cardio';
  const cState = sessionState[cardioKey] || 'idle';
  if (cState === 'skipped') {
    cCard.innerHTML = `<div class="row" style="justify-content:space-between;"><h2 style="color:#94a3b8;">🚴 ${day.cardio.name} (Preskočeno)</h2><button type="button" id="undoCardioBtn">Povrni</button></div>`;
    document.getElementById('undoCardioBtn').onclick = () => { sessionState[cardioKey] = 'idle'; renderSession(); };
  } else {
    cCard.innerHTML = `<div class="row" style="justify-content:space-between;flex-wrap:wrap;"><h2>🚴 ${(day.cardio && day.cardio.name) || '10 min bike'} <small style="color:#94a3b8;">(opcijsko)</small></h2><div class="row"><button type="button" id="skipCardioBtn">Preskoči</button><button type="button" class="btn-green" id="startCardioBtn">Začni 10 min</button></div></div><div class="meta"><span>Alarm ob 3:00 in 7:00 minuti</span></div>`;
    document.getElementById('skipCardioBtn').onclick = () => { sessionState[cardioKey] = 'skipped'; renderSession(); };
    document.getElementById('startCardioBtn').onclick = () => { sessionState[cardioKey] = 'running'; startTimer(((day.cardio && day.cardio.minutes) || 10) * 60, 'cardio'); };
  }
  const syncWrap = document.createElement('div');
  syncWrap.className = 'row';
  syncWrap.style.marginTop = '6px';
  syncWrap.innerHTML = `<button type="button" id="syncGdocsBtn" class="btn-blue" style="flex:1;">☁️ Sinhroniziraj Google Doc</button>` +
    (gdocsCfg.docUrl ? `<a href="${gdocsCfg.docUrl}" target="_blank"><button type="button">📄 Odpri Doc</button></a>` : '');
  cCard.appendChild(syncWrap);
  document.getElementById('syncGdocsBtn').onclick = () => syncToGoogleDocs(false);
  const finBtn = document.createElement('button');
  finBtn.type = 'button';
  finBtn.className = 'btn-green';
  finBtn.style.width = '100%';
  finBtn.style.marginTop = '8px';
  finBtn.textContent = '🏁 Zaključi trening (' + activeDay + ')';
  finBtn.onclick = () => finishWorkout(activeDay);
  cCard.appendChild(finBtn);
}

function solvePlates() {
  const gearKey = document.getElementById('calcGear').value, count = parseInt(document.getElementById('calcCount').value, 10);
  const target = parseFloat(document.getElementById('targetWeightInput').value) || 0, allowMicro = document.getElementById('useMicroBag').checked;
  const res = computeLoad(gearKey, count, target, allowMicro);
  const sideTxt = Object.entries(res.perSide).sort((a, b) => b[0] - a[0]).map(([w, q]) => `${q}× ${w} kg`).join(', ') || 'Samo palica';
  document.getElementById('calcResult').innerHTML = `<div><strong>Dejanska teža (${count === 2 ? 'na ročko' : 'skupaj'}):</strong> ${res.actual} kg</div><div><strong>Na vsako stran palice:</strong> ${sideTxt}${res.micro ? ' + 2×180g vrečki' : ''}</div><div style="margin-top:6px;color:#38bdf8;font-family:monospace;">${res.formula}</div>`;
}

function renderGear() {
  const root = document.getElementById('gearList'); root.innerHTML = '';
  Object.entries(store.gear).forEach(([key, g]) => {
    const card = document.createElement('div'); card.className = 'card';
    card.innerHTML = `<h2>${g.label}</h2>` +
      g.bars.map((b, bi) => `<div class="gear-row"><span>${b.name} (${b.weight} kg)</span><div class="row"><button type="button" data-bg="${key}" data-bi="${bi}" data-d="-1">-</button><strong>${b.qty}×</strong><button type="button" data-bg="${key}" data-bi="${bi}" data-d="1">+</button></div></div>`).join('') +
      g.plates.map((p, idx) => `<div class="gear-row"><span>Plošča <strong>${p.weight} kg</strong></span><div class="row"><button type="button" data-g="${key}" data-i="${idx}" data-d="-1">-</button><strong>${p.qty}×</strong><button type="button" data-g="${key}" data-i="${idx}" data-d="1">+</button></div></div>`).join('') +
      `<div class="row" style="margin-top:6px;"><input type="number" step="0.25" placeholder="Nova plošča (kg)" id="newPl_${key}"><button type="button" class="btn-blue" data-addpl="${key}">+ Dodaj ploščo</button></div>`;
    card.querySelectorAll('button[data-bg]').forEach(btn => {
      btn.onclick = () => { const b = store.gear[btn.dataset.bg].bars[parseInt(btn.dataset.bi, 10)]; b.qty = Math.max(1, b.qty + parseInt(btn.dataset.d, 10)); saveStore(); renderGear(); };
    });
    card.querySelectorAll('button[data-g]').forEach(btn => {
      btn.onclick = () => { const item = store.gear[btn.dataset.g].plates[parseInt(btn.dataset.i, 10)]; item.qty = Math.max(0, item.qty + parseInt(btn.dataset.d, 10)); saveStore(); renderGear(); solvePlates(); };
    });
    card.querySelector('button[data-addpl]').onclick = () => {
      const w = parseFloat(document.getElementById('newPl_' + key).value);
      if (w > 0) { store.gear[key].plates.push({ weight: w, qty: 2 }); saveStore(); renderGear(); }
    };
    root.appendChild(card);
  });
  const cfgCard = document.createElement('div'); cfgCard.className = 'card';
  cfgCard.innerHTML = `<h2>Varnostna kopija (lokalno v telefonu)</h2><p style="font-size:12.5px;color:#94a3b8;">Tvoja oprema, teže in vaje so shranjene izključno lokalno v napravi (niso na GitHubu).</p><div class="row"><button type="button" id="exportJsonBtn" class="btn-blue">Izvozi JSON</button><button type="button" id="importJsonBtn">Uvozi JSON</button></div>`;
  cfgCard.querySelector('#exportJsonBtn').onclick = () => {
    const txt = JSON.stringify(store);
    navigator.clipboard?.writeText(txt);
    alert('Varnostna kopija opreme in treningov je kopirana v odložišče!');
  };
  cfgCard.querySelector('#importJsonBtn').onclick = () => {
    const raw = prompt('Prilepi shranjen JSON:');
    if (!raw) return;
    try { store = JSON.parse(raw); saveStore(); renderGear(); alert('Podatki uspešno uvoženi!'); } catch (e) { alert('Neveljaven JSON.'); }
  };
  root.appendChild(cfgCard);
  const gdCard = document.createElement('div'); gdCard.className = 'card';
  gdCard.innerHTML = `<h2>☁️ Google Docs sinhronizacija</h2>
    <p style="font-size:12.5px;color:#94a3b8;">Prilepi svoj Google Apps Script Web App URL. Ob kliku se v tvojem Google Drivu ustvari ali posodobi nov dokument <strong>Fitnes Dnevnik (Auto-Sync)</strong>.</p>
    <input type="text" id="gdocsUrlInp" value="${gdocsCfg.scriptUrl || ''}" placeholder="https://google.com">
    <div class="row"><button type="button" id="saveGdocsBtn" class="btn-green">Shrani & Sinhroniziraj</button>${gdocsCfg.docUrl ? `<a href="${gdocsCfg.docUrl}" target="_blank"><button type="button">📄 Odpri Doc</button></a>` : ''}</div>
    ${gdocsCfg.lastSync ? `<div style="font-size:12px;color:#34d399;">Zadnja sinhronizacija: ${gdocsCfg.lastSync}</div>` : ''}`;
  gdCard.querySelector('#saveGdocsBtn').onclick = () => {
    gdocsCfg.scriptUrl = document.getElementById('gdocsUrlInp').value.trim();
    saveGdocsCfg();
    syncToGoogleDocs(false);
  };
  root.appendChild(gdCard);
}

function switchTab(id) {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.dataset.tab === id));
  ['home', 'prep', 'session', 'calc', 'gear'].forEach(t => document.getElementById('tab-' + t).hidden = (t !== id));
  if (id === 'home') renderHome();
  if (id === 'prep') renderPrep(); if (id === 'session') renderSession(); if (id === 'calc') solvePlates(); if (id === 'gear') renderGear();
}

function populateCalcSelect() {
  const sel = document.getElementById('calcGear');
  if (!sel) return;
  const opts = [];
  Object.entries(store.gear).forEach(([gKey, g]) => {
    (g.bars || []).forEach(b => opts.push(`<option value="${b.id}">${g.label}: ${b.name} (${b.weight} kg)</option>`));
  });
  if (opts.length) sel.innerHTML = opts.join('');
}

document.addEventListener('DOMContentLoaded', () => {
  populateCalcSelect();
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => switchTab(t.dataset.tab));
  document.querySelectorAll('.day-btn').forEach(b => { b.onclick = () => { document.querySelectorAll('.day-btn').forEach(x => x.classList.remove('active')); b.classList.add('active'); activeDay = b.dataset.day; prepIdx = 0; renderPrep(); renderSession(); }; });
  document.getElementById('timerPill').onclick = () => startTimer(0);
  ['calcGear', 'calcCount', 'targetWeightInput', 'useMicroBag'].forEach(id => document.getElementById(id).onchange = solvePlates);
  document.getElementById('targetWeightInput').oninput = solvePlates;
  const step = (d) => { const el = document.getElementById('targetWeightInput'); el.value = Math.max(0.5, +((parseFloat(el.value) || 0) + d).toFixed(2)); solvePlates(); };
  document.getElementById('calcStepDownBig').onclick = () => step(-0.5); document.getElementById('calcStepDown').onclick = () => step(-0.25);
  document.getElementById('calcStepUp').onclick = () => step(0.25); document.getElementById('calcStepUpBig').onclick = () => step(0.5);
  renderHome();
});
