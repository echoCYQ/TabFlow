document.addEventListener('DOMContentLoaded', () => {
  const DEFAULTS = {
    theme: 'violet', corners: 'rounded', cardSize: 'normal',
    cardGap: 10, cardCols: 4, particles: true,
    defaultView: 'all', showFavicon: true, showDomain: true,
    showTime: true, showActive: true, highlightDupes: true
  };

  const state = {
    tabs: [], windows: [], view: 'all', search: '', timeRange: 'all',
    selectedDomain: null, selectedWindow: null, tabTimestamps: {},
    settings: { ...DEFAULTS }
  };

  const $ = id => document.getElementById(id);
  const content = $('content');

  init();

  async function init() {
    updateClock();
    setInterval(updateClock, 1000);
    loadTabTimestamps();
    await loadSettings();
    applyAllSettings();
    await loadTabs();
    bindEvents();
  }

  /* ---- Settings persistence ---- */
  async function loadSettings() {
    try {
      const res = await msg({ action: 'getSettings' });
      if (res && res.settings) Object.assign(state.settings, res.settings);
    } catch(e) {}
    state.view = state.settings.defaultView || 'all';
  }

  function saveSettings() {
    msg({ action: 'setSettings', settings: state.settings });
  }

  function applyAllSettings() {
    const s = state.settings;
    document.documentElement.setAttribute('data-theme', s.theme);
    document.documentElement.setAttribute('data-corners', s.corners);
    document.documentElement.setAttribute('data-card-size', s.cardSize);
    document.documentElement.style.setProperty('--card-gap', s.cardGap + 'px');
    document.documentElement.style.setProperty('--card-cols', s.cardCols);

    // Sync settings UI
    syncToggleGroup('cornerStyleGroup', s.corners);
    syncToggleGroup('cardSizeGroup', s.cardSize);
    syncToggleGroup('defaultViewGroup', s.defaultView);
    syncRange('cardGap', 'cardGapVal', s.cardGap, 'px');
    syncRange('cardCols', 'cardColsVal', s.cardCols, '');
    syncCheckbox('particlesToggle', s.particles);
    syncCheckbox('showFavicon', s.showFavicon);
    syncCheckbox('showDomain', s.showDomain);
    syncCheckbox('showTime', s.showTime);
    syncCheckbox('showActive', s.showActive);
    syncCheckbox('highlightDupes', s.highlightDupes);

    // Theme cards
    document.querySelectorAll('.theme-card').forEach(c => {
      c.classList.toggle('active', c.dataset.theme === s.theme);
    });
    // Sidebar view buttons
    document.querySelectorAll('.sidebar-btn[data-view]').forEach(b => {
      b.classList.toggle('active', b.dataset.view === state.view);
    });

    if (s.particles) createParticles(); else $('particles').innerHTML = '';
  }

  function syncToggleGroup(id, val) {
    const el = $(id); if (!el) return;
    el.querySelectorAll('.stg-btn').forEach(b => b.classList.toggle('active', b.dataset.val === val));
  }
  function syncRange(id, valId, val, unit) {
    const el = $(id); if (el) { el.value = val; $(valId).textContent = val + unit; }
  }
  function syncCheckbox(id, val) {
    const el = $(id); if (el) el.checked = val;
  }

  /* ---- Tab loading ---- */
  async function loadTabs() {
    try {
      const [tabsRes, windowsRes] = await Promise.all([
        msg({ action: 'getAllTabs' }),
        msg({ action: 'getAllWindows' })
      ]);
      state.tabs = tabsRes.tabs || [];
      state.windows = (windowsRes.windows || []).filter(w => w.type === 'normal');
      recordTimestamps();
      render();
    } catch (e) {
      content.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-text">TabFlow Dashboard</div><div class="empty-sub">Load as Chrome extension to see tabs</div></div>`;
    }
  }

  function msg(data) {
    return new Promise(r => chrome.runtime.sendMessage(data, r));
  }

  function recordTimestamps() {
    const now = Date.now();
    state.tabs.forEach(t => { if (!state.tabTimestamps[t.id]) state.tabTimestamps[t.id] = now; });
    const ids = new Set(state.tabs.map(t => t.id));
    Object.keys(state.tabTimestamps).forEach(id => { if (!ids.has(+id)) delete state.tabTimestamps[id]; });
    saveTabTimestamps();
  }
  function loadTabTimestamps() { try { const s = localStorage.getItem('tf_ts'); if (s) state.tabTimestamps = JSON.parse(s); } catch(e){} }
  function saveTabTimestamps() { try { localStorage.setItem('tf_ts', JSON.stringify(state.tabTimestamps)); } catch(e){} }

  /* ---- Events ---- */
  function bindEvents() {
    // Sidebar view
    document.querySelectorAll('.sidebar-btn[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.view = btn.dataset.view;
        state.selectedDomain = null; state.selectedWindow = null;
        render();
      });
    });

    // Time filter
    document.querySelectorAll('.time-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.timeRange = btn.dataset.range;
        render();
      });
    });

    // Settings open/close
    $('settingsBtn').addEventListener('click', () => $('settingsOverlay').classList.add('open'));
    $('settingsClose').addEventListener('click', closeSettings);
    $('settingsOverlay').addEventListener('click', e => { if (e.target === $('settingsOverlay')) closeSettings(); });

    // Theme cards
    document.querySelectorAll('.theme-card').forEach(c => {
      c.addEventListener('click', () => {
        state.settings.theme = c.dataset.theme;
        applyAndSave();
      });
    });

    // Toggle groups
    bindToggleGroup('cornerStyleGroup', v => { state.settings.corners = v; applyAndSave(); });
    bindToggleGroup('cardSizeGroup', v => { state.settings.cardSize = v; applyAndSave(); });
    bindToggleGroup('defaultViewGroup', v => { state.settings.defaultView = v; state.view = v; applyAndSave(); render(); });

    // Ranges
    bindRange('cardGap', 'cardGapVal', 'px', v => { state.settings.cardGap = v; applyAndSave(); });
    bindRange('cardCols', 'cardColsVal', '', v => { state.settings.cardCols = v; applyAndSave(); });

    // Checkboxes
    bindCheckbox('particlesToggle', v => { state.settings.particles = v; applyAndSave(); });
    bindCheckbox('showFavicon', v => { state.settings.showFavicon = v; applyAndSave(); render(); });
    bindCheckbox('showDomain', v => { state.settings.showDomain = v; applyAndSave(); render(); });
    bindCheckbox('showTime', v => { state.settings.showTime = v; applyAndSave(); render(); });
    bindCheckbox('showActive', v => { state.settings.showActive = v; applyAndSave(); render(); });
    bindCheckbox('highlightDupes', v => { state.settings.highlightDupes = v; applyAndSave(); render(); });

    // Live tab events
    chrome.tabs.onCreated?.addListener(() => loadTabs());
    chrome.tabs.onRemoved?.addListener(() => setTimeout(loadTabs, 200));
    chrome.tabs.onUpdated?.addListener(() => loadTabs());
  }

  function closeSettings() { $('settingsOverlay').classList.remove('open'); }
  function applyAndSave() { applyAllSettings(); saveSettings(); }

  function bindToggleGroup(id, cb) {
    const el = $(id); if (!el) return;
    el.querySelectorAll('.stg-btn').forEach(b => {
      b.addEventListener('click', () => {
        el.querySelectorAll('.stg-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        cb(b.dataset.val);
      });
    });
  }
  function bindRange(id, valId, unit, cb) {
    const el = $(id); if (!el) return;
    el.addEventListener('input', () => { $(valId).textContent = el.value + unit; cb(+el.value); });
  }
  function bindCheckbox(id, cb) {
    const el = $(id); if (!el) return;
    el.addEventListener('change', () => cb(el.checked));
  }

  /* ---- Filtering ---- */
  function getFilteredTabs() {
    let tabs = [...state.tabs];
    if (state.search) {
      const q = state.search.toLowerCase();
      tabs = tabs.filter(t => (t.title||'').toLowerCase().includes(q) || (t.url||'').toLowerCase().includes(q));
    }
    if (state.timeRange !== 'all') {
      const cutoff = Date.now() - parseInt(state.timeRange) * 60000;
      tabs = tabs.filter(t => (state.tabTimestamps[t.id]||0) >= cutoff);
    }
    return tabs;
  }

  /* ---- Render ---- */
  function render() {
    const tabs = getFilteredTabs();
    updateStats(tabs);
    renderDomainList();
    renderWindowList();
    content.innerHTML = '';

    if (!tabs.length) {
      content.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-text">No tabs found</div><div class="empty-sub">${state.search?'Try different search':'Tabs will appear here'}</div></div>`;
      return;
    }

    switch (state.view) {
      case 'domain': renderByDomain(tabs); break;
      case 'time': renderByTime(tabs); break;
      case 'windows': renderByWindow(tabs); break;
      default: renderAll(tabs);
    }
  }

  function renderAll(tabs) {
    content.appendChild(makeWinCard('All Tabs', tabs.length, null, tabs));
  }

  function renderByDomain(tabs) {
    const groups = {};
    tabs.forEach(t => {
      let d = 'Other'; try { d = new URL(t.url).hostname || 'Other'; } catch(e){}
      (groups[d] = groups[d] || []).push(t);
    });
    Object.entries(groups).sort((a,b) => b[1].length - a[1].length).forEach(([domain, dtabs], i) => {
      const card = makeWinCard(domain, dtabs.length, null, dtabs);
      card.style.animationDelay = `${i*0.05}s`;
      content.appendChild(card);
    });
  }

  function renderByTime(tabs) {
    const now = Date.now();
    const ranges = [
      {label:'Last 5 min', max:5*60000}, {label:'Last 10 min', max:10*60000},
      {label:'Last 30 min', max:30*60000}, {label:'Last 1 hour', max:3600000},
      {label:'Older', max:Infinity}
    ];
    const buckets = ranges.map(r => ({...r, tabs:[]}));
    tabs.forEach(t => {
      const age = now - (state.tabTimestamps[t.id]||now);
      const b = buckets.find(b => age < b.max);
      if (b) b.tabs.push(t);
    });
    buckets.forEach((b,i) => {
      if (!b.tabs.length) return;
      const timeStr = b.max < Infinity ? `< ${b.max/60000} min` : null;
      const card = makeWinCard(b.label, b.tabs.length, timeStr, b.tabs);
      card.style.animationDelay = `${i*0.05}s`;
      content.appendChild(card);
    });
  }

  function renderByWindow(tabs) {
    state.windows.forEach((win, i) => {
      const wt = (win.tabs||[]).filter(t => tabs.some(ft => ft.id===t.id));
      if (!wt.length) return;
      const label = `Window ${i+1}${win.focused?' (Current)':''}`;
      const card = makeWinCard(label, wt.length, null, wt);
      card.style.animationDelay = `${i*0.05}s`;
      content.appendChild(card);
    });
  }

  /* ---- Window card builder ---- */
  function makeWinCard(title, count, timeStr, tabs) {
    const group = document.createElement('div');
    group.className = 'group';
    group.innerHTML = `
      <div class="win-card">
        <div class="win-bar">
          <div class="win-dots"><span class="win-dot r"></span><span class="win-dot y"></span><span class="win-dot g"></span></div>
          <span class="win-title">${esc(title)}</span>
          <span class="win-badge">${count} tabs</span>
          ${timeStr ? `<span style="font-size:10px;color:var(--text-muted)">${timeStr}</span>` : ''}
        </div>
        <div class="win-body"></div>
      </div>`;
    const grid = document.createElement('div');
    grid.className = 'tab-grid';

    const dupeUrls = findDuplicates(tabs);
    tabs.forEach((tab, idx) => {
      grid.appendChild(makeTabCard(tab, idx, dupeUrls));
    });
    group.querySelector('.win-body').appendChild(grid);
    return group;
  }

  function findDuplicates(tabs) {
    const counts = {};
    tabs.forEach(t => { const u = t.url; counts[u] = (counts[u]||0)+1; });
    return new Set(Object.keys(counts).filter(u => counts[u]>1));
  }

  /* ---- Tab card builder ---- */
  function makeTabCard(tab, idx, dupeUrls) {
    const s = state.settings;
    const card = document.createElement('div');
    card.className = 'tab-card';
    if (tab.active) card.classList.add('current');
    if (tab.pinned) card.classList.add('pinned');
    if (s.highlightDupes && dupeUrls.has(tab.url)) card.classList.add('duplicate');
    card.style.animationDelay = `${idx*0.025}s`;

    let domain = '';
    try { domain = new URL(tab.url).hostname; } catch(e){ domain = tab.url || ''; }

    const ts = state.tabTimestamps[tab.id];
    const timeLabel = ts ? getTimeAgo(ts) : '';

    const faviconUrl = getFaviconUrl(tab);

    card.innerHTML = `
      <div class="tab-card-top">
        <img class="tab-favicon${s.showFavicon?'':' hidden'}"
             src="${faviconUrl}"
             onerror="this.onerror=null;this.src='data:image/svg+xml,${encodeURIComponent(fallbackSvg(tab.title))}'" />
        <span class="tab-title">${esc(tab.title||'New Tab')}</span>
        <span class="tab-active-badge${s.showActive?'':' hidden-badge'}">ACTIVE</span>
        <button class="tab-close" title="Close">&times;</button>
      </div>
      <div class="tab-meta">
        <span class="tab-domain${s.showDomain?'':' hidden'}">${esc(domain)}</span>
        <span class="tab-time${s.showTime&&timeLabel?'':' hidden'}">${timeLabel}</span>
      </div>`;

    card.addEventListener('click', e => {
      if (e.target.closest('.tab-close')) {
        e.stopPropagation();
        card.style.transform = 'scale(.9)'; card.style.opacity = '0';
        setTimeout(() => {
          msg({action:'closeTab',tabId:tab.id});
          card.remove();
          state.tabs = state.tabs.filter(t=>t.id!==tab.id);
          updateStats(getFilteredTabs());
        }, 220);
        return;
      }
      msg({action:'switchToTab',tabId:tab.id,windowId:tab.windowId});
    });
    return card;
  }

  function getFaviconUrl(tab) {
    if (tab.favIconUrl && tab.favIconUrl.startsWith('http')) return tab.favIconUrl;
    if (tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(tab.url).hostname)}&sz=64`;
    }
    return 'data:image/svg+xml,' + encodeURIComponent(fallbackSvg(tab.title));
  }

  function fallbackSvg(title) {
    const ch = (title||'?')[0].toUpperCase();
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#1a1a2e"/><text x="16" y="22" text-anchor="middle" font-size="16" fill="#8b5cf6" font-family="sans-serif">${ch}</text></svg>`;
  }

  /* ---- Sidebar lists ---- */
  function renderDomainList() {
    const el = $('domainList');
    el.innerHTML = '<div class="sidebar-section-title">Domains</div>';
    const domains = {};
    state.tabs.forEach(t => {
      let d='Other'; try{d=new URL(t.url).hostname||'Other'}catch(e){}
      if(!domains[d]) domains[d]={count:0,favicon:getFaviconUrl(t)};
      domains[d].count++;
    });
    Object.entries(domains).sort((a,b)=>b[1].count-a[1].count).slice(0,12).forEach(([d,info])=>{
      const btn=document.createElement('button');
      btn.className=`sidebar-btn${state.selectedDomain===d?' active':''}`;
      btn.innerHTML=`<img class="sidebar-domain-favicon" src="${info.favicon}" onerror="this.style.display='none'"/><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d}</span><span class="sidebar-domain-count">${info.count}</span>`;
      btn.addEventListener('click',()=>{
        state.view='domain'; state.selectedDomain=state.selectedDomain===d?null:d;
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));
        document.querySelector('[data-view="domain"]').classList.add('active');
        render();
      });
      el.appendChild(btn);
    });
  }

  function renderWindowList() {
    const el = $('windowList');
    el.innerHTML = '<div class="sidebar-section-title">Windows</div>';
    state.windows.forEach((win,i) => {
      const c = win.tabs?.length||0;
      const btn = document.createElement('button');
      btn.className = `sidebar-btn${state.selectedWindow===win.id?' active':''}`;
      btn.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16"><rect x="2" y="3" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 7h16" stroke="currentColor" stroke-width="1.5"/></svg><span>Win ${i+1}${win.focused?' ★':''}</span><span class="sidebar-domain-count">${c}</span>`;
      btn.addEventListener('click',()=>{
        state.view='windows'; state.selectedWindow=state.selectedWindow===win.id?null:win.id;
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));
        document.querySelector('[data-view="windows"]').classList.add('active');
        render();
      });
      el.appendChild(btn);
    });
  }

  /* ---- Stats & Clock ---- */
  function updateStats(tabs) {
    $('tabCount').textContent = tabs.length;
    $('totalCount').textContent = state.tabs.length;
    $('windowCount').textContent = state.windows.length;
    const domains = new Set();
    tabs.forEach(t=>{try{domains.add(new URL(t.url).hostname)}catch(e){}});
    $('domainCount').textContent = domains.size;
  }

  function updateClock() {
    const now = new Date();
    $('timeDisplay').textContent = `${p(now.getHours())}:${p(now.getMinutes())}`;
    const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    $('dateDisplay').textContent = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
  }
  function p(n){return String(n).padStart(2,'0')}

  function getTimeAgo(ts) {
    const m = Math.floor((Date.now()-ts)/60000);
    if(m<1) return 'just now';
    if(m<60) return m+'m ago';
    const h=Math.floor(m/60);
    if(h<24) return h+'h ago';
    return Math.floor(h/24)+'d ago';
  }

  function createParticles() {
    const c = $('particles'); c.innerHTML = '';
    if (!state.settings.particles) return;
    const st = getComputedStyle(document.documentElement);
    const colors = [st.getPropertyValue('--accent').trim(), st.getPropertyValue('--accent-light').trim(), st.getPropertyValue('--pink').trim()].filter(Boolean);
    for(let i=0;i<20;i++){
      const d=document.createElement('div'); d.className='particle';
      d.style.left=`${Math.random()*100}%`;
      d.style.animationDuration=`${8+Math.random()*12}s`;
      d.style.animationDelay=`${Math.random()*10}s`;
      d.style.width=d.style.height=`${2+Math.random()*3}px`;
      d.style.background=colors[Math.floor(Math.random()*colors.length)]||'#8b5cf6';
      c.appendChild(d);
    }
  }

  function esc(s){const d=document.createElement('div');d.textContent=s||'';return d.innerHTML}
});
