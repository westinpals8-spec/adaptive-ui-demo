/**
 * AdaptiveEngine — lightweight AI-style behavioral adaptation
 * Tracks user interactions and mutates the UI to reflect learned preferences.
 */

const AdaptiveEngine = (() => {
  const STORAGE_KEY = 'adaptive_ui_state';

  const defaultState = {
    clickCounts: {},
    sessionTime: 0,
    interactionSpeed: [],
    expertScore: 0,
    theme: 'light',
    fontSize: 'medium',
    totalClicks: 0,
    lastClickTime: null,
    userSetTheme: false,
  };

  let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || { ...defaultState };

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function reset() {
    state = { ...defaultState };
    save();
    applyAll();
    renderInsights();
  }

  function trackClick(featureId) {
    const now = Date.now();
    if (state.lastClickTime) {
      const delta = now - state.lastClickTime;
      state.interactionSpeed.push(delta);
      if (state.interactionSpeed.length > 20) state.interactionSpeed.shift();
    }
    state.lastClickTime = now;
    state.clickCounts[featureId] = (state.clickCounts[featureId] || 0) + 1;
    state.totalClicks++;
    updateExpertScore();
    save();
    applyAll();
    renderInsights();
  }

  function updateExpertScore() {
    const avgSpeed = state.interactionSpeed.length
      ? state.interactionSpeed.reduce((a, b) => a + b, 0) / state.interactionSpeed.length
      : 3000;
    const speedScore  = Math.max(0, Math.min(50, (3000 - avgSpeed) / 3000 * 50));
    const breadthScore = Math.min(50, Object.keys(state.clickCounts).length * 7);
    state.expertScore = Math.round(speedScore + breadthScore);
  }

  function adaptNavOrder() {
    const nav = document.getElementById('adaptive-nav');
    if (!nav) return;
    const items = Array.from(nav.querySelectorAll('.nav-item'));
    items.sort((a, b) => {
      const ca = state.clickCounts[a.dataset.feature] || 0;
      const cb = state.clickCounts[b.dataset.feature] || 0;
      return cb - ca;
    });
    items.forEach(el => nav.appendChild(el));
    items.forEach(el => {
      const badge = el.querySelector('.usage-badge');
      if (badge) badge.textContent = state.clickCounts[el.dataset.feature]
        ? `${state.clickCounts[el.dataset.feature]}×` : '';
    });
  }

  function adaptComplexity() {
    const score = state.expertScore;
    const label = score < 30 ? 'Beginner' : score < 65 ? 'Intermediate' : 'Expert';
    const colors = { Beginner: '#4caf50', Intermediate: '#2196f3', Expert: '#9c27b0' };
    const badge = document.getElementById('expertise-badge');
    if (badge) { badge.textContent = label; badge.style.background = colors[label]; }

    const advanced = document.getElementById('advanced-panel');
    if (advanced) advanced.style.display = score >= 30 ? 'block' : 'none';
    const expert = document.getElementById('expert-panel');
    if (expert) expert.style.display = score >= 65 ? 'block' : 'none';

    document.querySelectorAll('[data-tooltip-short][data-tooltip-long]').forEach(el => {
      el.title = score < 30 ? el.dataset.tooltipLong : el.dataset.tooltipShort;
    });
  }

  function adaptThemeByTime() {
    if (!state.userSetTheme) {
      const hour = new Date().getHours();
      state.theme = (hour >= 19 || hour < 7) ? 'dark' : 'light';
    }
    applyTheme(state.theme);
  }

  function adaptQuickAccess() {
    const qa = document.getElementById('quick-access');
    if (!qa) return;
    const sorted = Object.entries(state.clickCounts)
      .sort(([, a], [, b]) => b - a).slice(0, 3).map(([id]) => id);
    qa.innerHTML = sorted.length
      ? `<strong>⚡ AI Quick Access</strong><div class="qa-buttons">${sorted.map(id =>
          `<button class="qa-btn" onclick="AdaptiveEngine.trackClick('${id}'); showPanel('${id}')">${id}</button>`
        ).join('')}</div>`
      : `<em>Interact with features to unlock AI-curated shortcuts</em>`;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('theme-indicator');
    if (btn) btn.textContent = { light: '☀️ Light', dark: '🌙 Dark', 'high-contrast': '⚡ High Contrast' }[theme] || theme;
  }

  function setTheme(theme) {
    state.theme = theme; state.userSetTheme = true; save(); applyTheme(theme);
  }

  function setFontSize(size) {
    state.fontSize = size; save();
    const map = { small: '13px', medium: '15px', large: '18px' };
    document.documentElement.style.setProperty('--base-font', map[size]);
    document.querySelectorAll('.font-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.size === size));
  }

  function applyAll() {
    adaptNavOrder(); adaptComplexity(); adaptThemeByTime();
    adaptQuickAccess(); setFontSize(state.fontSize);
  }

  function renderInsights() {
    const panel = document.getElementById('insights-data');
    if (!panel) return;
    const avgSpeed = state.interactionSpeed.length
      ? Math.round(state.interactionSpeed.reduce((a, b) => a + b, 0) / state.interactionSpeed.length) : 0;
    panel.innerHTML = `
      <div class="insight-row"><span>Total interactions</span><strong>${state.totalClicks}</strong></div>
      <div class="insight-row"><span>Expertise score</span><strong>${state.expertScore} / 100</strong></div>
      <div class="insight-row"><span>Avg. click interval</span><strong>${avgSpeed ? avgSpeed + ' ms' : '—'}</strong></div>
      <div class="insight-row"><span>Active theme</span><strong>${state.theme}</strong></div>
      <div class="insight-row"><span>Features explored</span><strong>${Object.keys(state.clickCounts).length}</strong></div>
      <hr>
      <p style="font-size:0.82em;margin:6px 0 4px;color:var(--muted)">Feature usage frequency:</p>
      ${Object.entries(state.clickCounts).sort(([,a],[,b])=>b-a).map(([k,v])=>`
        <div class="insight-row bar-row">
          <span>${k}</span>
          <div class="bar-wrap"><div class="bar" style="width:${Math.min(100,v*10)}%">${v}×</div></div>
        </div>`).join('')||'<em style="color:var(--muted)">No usage data yet — click nav items above.</em>'}
    `;
  }

  function init() {
    applyAll(); renderInsights();
    setInterval(() => { state.sessionTime++; save(); }, 1000);
  }

  return { init, trackClick, setTheme, setFontSize, reset, getState: () => state };
})();

function showPanel(id) {
  document.querySelectorAll('.content-panel').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('panel-' + id);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('selected'));
  const navItem = document.querySelector(`.nav-item[data-feature="${id}"]`);
  if (navItem) navItem.classList.add('selected');
}

window.addEventListener('DOMContentLoaded', () => AdaptiveEngine.init());
