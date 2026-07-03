document.addEventListener('DOMContentLoaded', () => {
  const state = {
    tabs: [],
    windows: [],
    view: 'all',
    layout: 'grid',
    search: '',
    timeRange: 'all',
    selectedDomain: null,
    selectedWindow: null,
    tabTimestamps: {}
  };

  const content = document.getElementById('content');
  const searchInput = document.getElementById('searchInput');

  init();

  async function init() {
    updateClock();
    setInterval(updateClock, 1000);
    createParticles();
    updateGreeting();
    loadTabTimestamps();
    await loadTabs();
    bindEvents();
  }

  async function loadTabs() {
    try {
      const [tabsRes, windowsRes] = await Promise.all([
        sendMessage({ action: 'getAllTabs' }),
        sendMessage({ action: 'getAllWindows' })
      ]);
      state.tabs = tabsRes.tabs || [];
      state.windows = windowsRes.windows || [];
      recordTimestamps();
      render();
    } catch (e) {
      content.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <div class="empty-text">TabFlow Dashboard</div>
          <div class="empty-sub">Open this page as a Chrome extension to see your tabs</div>
        </div>`;
    }
  }

  function sendMessage(msg) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(msg, resolve);
    });
  }

  function recordTimestamps() {
    const now = Date.now();
    state.tabs.forEach(tab => {
      if (!state.tabTimestamps[tab.id]) {
        state.tabTimestamps[tab.id] = now;
      }
    });
    const activeIds = new Set(state.tabs.map(t => t.id));
    Object.keys(state.tabTimestamps).forEach(id => {
      if (!activeIds.has(parseInt(id))) delete state.tabTimestamps[id];
    });
    saveTabTimestamps();
  }

  function loadTabTimestamps() {
    try {
      const saved = localStorage.getItem('tabflow_timestamps');
      if (saved) state.tabTimestamps = JSON.parse(saved);
    } catch(e) {}
  }

  function saveTabTimestamps() {
    try {
      localStorage.setItem('tabflow_timestamps', JSON.stringify(state.tabTimestamps));
    } catch(e) {}
  }

  function bindEvents() {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      render();
    });

    document.querySelectorAll('.sidebar-btn[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.view = btn.dataset.view;
        state.selectedDomain = null;
        state.selectedWindow = null;
        render();
      });
    });

    document.querySelectorAll('.time-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.timeRange = btn.dataset.range;
        render();
      });
    });

    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.layout = btn.dataset.layout;
        render();
      });
    });

    chrome.tabs.onCreated?.addListener(() => loadTabs());
    chrome.tabs.onRemoved?.addListener(() => setTimeout(loadTabs, 200));
    chrome.tabs.onUpdated?.addListener(() => loadTabs());
  }

  function getFilteredTabs() {
    let tabs = [...state.tabs];
    if (state.search) {
      const q = state.search.toLowerCase();
      tabs = tabs.filter(t =>
        (t.title || '').toLowerCase().includes(q) ||
        (t.url || '').toLowerCase().includes(q)
      );
    }
    if (state.timeRange !== 'all') {
      const mins = parseInt(state.timeRange);
      const cutoff = Date.now() - mins * 60 * 1000;
      tabs = tabs.filter(t => (state.tabTimestamps[t.id] || 0) >= cutoff);
    }
    return tabs;
  }

  function render() {
    const tabs = getFilteredTabs();
    updateStats(tabs);
    renderDomainList();
    renderWindowList();

    content.innerHTML = '';

    if (tabs.length === 0) {
      content.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <div class="empty-text">No tabs found</div>
          <div class="empty-sub">${state.search ? 'Try a different search term' : 'All your tabs will appear here'}</div>
        </div>`;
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
    const group = createGroup('All Tabs', tabs.length, null, '📋');
    const grid = createGrid(tabs);
    group.appendChild(grid);
    content.appendChild(group);
  }

  function renderByDomain(tabs) {
    const domains = {};
    tabs.forEach(tab => {
      let domain = 'Other';
      try { domain = new URL(tab.url).hostname || 'Other'; } catch(e) {}
      if (!domains[domain]) domains[domain] = [];
      domains[domain].push(tab);
    });

    const sorted = Object.entries(domains).sort((a, b) => b[1].length - a[1].length);

    if (state.selectedDomain) {
      const domainTabs = domains[state.selectedDomain] || [];
      const group = createGroup(state.selectedDomain, domainTabs.length, domainTabs[0]?.favIconUrl);
      group.appendChild(createGrid(domainTabs));
      content.appendChild(group);
      return;
    }

    sorted.forEach(([domain, domainTabs], idx) => {
      const group = createGroup(domain, domainTabs.length, domainTabs[0]?.favIconUrl);
      group.style.animationDelay = `${idx * 0.06}s`;
      group.appendChild(createGrid(domainTabs));
      content.appendChild(group);
    });
  }

  function renderByTime(tabs) {
    const now = Date.now();
    const ranges = [
      { label: 'Last 5 minutes', icon: '⚡', max: 5 * 60 * 1000 },
      { label: 'Last 10 minutes', icon: '🕐', max: 10 * 60 * 1000 },
      { label: 'Last 30 minutes', icon: '🕑', max: 30 * 60 * 1000 },
      { label: 'Last 1 hour', icon: '🕒', max: 60 * 60 * 1000 },
      { label: 'Older', icon: '📦', max: Infinity }
    ];

    const buckets = ranges.map(r => ({ ...r, tabs: [] }));
    tabs.forEach(tab => {
      const age = now - (state.tabTimestamps[tab.id] || now);
      const bucket = buckets.find(b => age < b.max);
      if (bucket) bucket.tabs.push(tab);
    });

    buckets.forEach((bucket, idx) => {
      if (bucket.tabs.length === 0) return;
      const group = createGroup(bucket.label, bucket.tabs.length, null, bucket.icon);
      group.style.animationDelay = `${idx * 0.06}s`;
      const header = group.querySelector('.group-header');
      if (bucket.max < Infinity) {
        const timeEl = document.createElement('span');
        timeEl.className = 'group-time';
        timeEl.textContent = `< ${bucket.max / 60000} min`;
        header.appendChild(timeEl);
      }
      group.appendChild(createGrid(bucket.tabs));
      content.appendChild(group);
    });
  }

  function renderByWindow(tabs) {
    state.windows.forEach((win, idx) => {
      const winTabs = win.tabs || [];
      const filtered = winTabs.filter(t =>
        tabs.some(ft => ft.id === t.id)
      );
      if (filtered.length === 0) return;

      const label = `Window ${idx + 1}${win.focused ? ' (Current)' : ''}`;
      const group = createGroup(label, filtered.length, null, '🖥️');
      group.style.animationDelay = `${idx * 0.06}s`;
      group.appendChild(createGrid(filtered));
      content.appendChild(group);
    });
  }

  function createGroup(title, count, faviconUrl, emoji) {
    const group = document.createElement('div');
    group.className = 'group';

    const header = document.createElement('div');
    header.className = 'group-header';

    const icon = document.createElement('div');
    icon.className = 'group-icon';
    if (faviconUrl) {
      const img = document.createElement('img');
      img.src = faviconUrl;
      img.onerror = () => { icon.innerHTML = `<svg viewBox="0 0 20 20" width="20" height="20"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`; };
      icon.appendChild(img);
    } else {
      icon.textContent = emoji || '📁';
      icon.style.fontSize = '18px';
    }
    header.appendChild(icon);

    const titleEl = document.createElement('span');
    titleEl.className = 'group-title';
    titleEl.textContent = title;
    header.appendChild(titleEl);

    const countEl = document.createElement('span');
    countEl.className = 'group-count';
    countEl.textContent = `(${count})`;
    header.appendChild(countEl);

    group.appendChild(header);
    return group;
  }

  function createGrid(tabs) {
    const grid = document.createElement('div');
    grid.className = `tab-grid${state.layout === 'list' ? ' list' : ''}`;

    tabs.forEach((tab, idx) => {
      const card = createTabCard(tab, idx);
      grid.appendChild(card);
    });

    return grid;
  }

  function createTabCard(tab, idx) {
    const card = document.createElement('div');
    card.className = 'tab-card';
    if (tab.active) card.classList.add('current');
    if (tab.pinned) card.classList.add('pinned');
    card.style.animationDelay = `${idx * 0.03}s`;

    let domain = '';
    try { domain = new URL(tab.url).hostname; } catch(e) { domain = tab.url || ''; }

    const ts = state.tabTimestamps[tab.id];
    const timeLabel = ts ? getTimeAgo(ts) : '';

    card.innerHTML = `
      <img class="tab-favicon" src="${tab.favIconUrl || ''}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22><rect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%231a1a2e%22/><text x=%2216%22 y=%2222%22 text-anchor=%22middle%22 font-size=%2216%22 fill=%22%238b5cf6%22>${(tab.title || '?')[0].toUpperCase()}</text></svg>'" />
      <div class="tab-info">
        <div class="tab-title">${escapeHtml(tab.title || 'New Tab')}</div>
        <div class="tab-url">${escapeHtml(domain)}</div>
        ${timeLabel ? `<div class="tab-time-label">${timeLabel}</div>` : ''}
      </div>
      <div class="tab-actions">
        <button class="tab-action-btn close-btn" title="Close tab">×</button>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('.close-btn')) {
        e.stopPropagation();
        card.style.transform = 'scale(0.85) translateX(20px)';
        card.style.opacity = '0';
        setTimeout(() => {
          sendMessage({ action: 'closeTab', tabId: tab.id });
          card.remove();
          state.tabs = state.tabs.filter(t => t.id !== tab.id);
          updateStats(getFilteredTabs());
        }, 250);
        return;
      }
      sendMessage({ action: 'switchToTab', tabId: tab.id, windowId: tab.windowId });
    });

    card.draggable = true;
    card.addEventListener('dragstart', (e) => {
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', tab.id.toString());
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));

    return card;
  }

  function renderDomainList() {
    const domainListEl = document.getElementById('domainList');
    domainListEl.innerHTML = '<div class="sidebar-section-title">Domains</div>';

    const domains = {};
    state.tabs.forEach(tab => {
      let domain = 'Other';
      try { domain = new URL(tab.url).hostname || 'Other'; } catch(e) {}
      if (!domains[domain]) domains[domain] = { count: 0, favicon: tab.favIconUrl };
      domains[domain].count++;
    });

    Object.entries(domains)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 15)
      .forEach(([domain, info]) => {
        const btn = document.createElement('button');
        btn.className = `sidebar-btn${state.selectedDomain === domain ? ' active' : ''}`;
        btn.innerHTML = `
          <img class="sidebar-domain-favicon" src="${info.favicon || ''}" onerror="this.style.display='none'" />
          <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${domain}</span>
          <span class="sidebar-domain-count">${info.count}</span>
        `;
        btn.addEventListener('click', () => {
          state.view = 'domain';
          state.selectedDomain = state.selectedDomain === domain ? null : domain;
          document.querySelectorAll('.sidebar-btn[data-view]').forEach(b => b.classList.remove('active'));
          document.querySelector('[data-view="domain"]').classList.add('active');
          render();
        });
        domainListEl.appendChild(btn);
      });
  }

  function renderWindowList() {
    const windowListEl = document.getElementById('windowList');
    windowListEl.innerHTML = '<div class="sidebar-section-title">Windows</div>';

    state.windows.forEach((win, idx) => {
      const tabCount = win.tabs?.length || 0;
      const btn = document.createElement('button');
      btn.className = `sidebar-btn${state.selectedWindow === win.id ? ' active' : ''}`;
      btn.innerHTML = `
        <svg viewBox="0 0 20 20" width="18" height="18"><rect x="2" y="3" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 7h16" stroke="currentColor" stroke-width="1.5"/></svg>
        <span>Window ${idx + 1}${win.focused ? ' ★' : ''}</span>
        <span class="sidebar-domain-count">${tabCount}</span>
      `;
      btn.addEventListener('click', () => {
        state.view = 'windows';
        state.selectedWindow = state.selectedWindow === win.id ? null : win.id;
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b => b.classList.remove('active'));
        document.querySelector('[data-view="windows"]').classList.add('active');
        render();
      });
      windowListEl.appendChild(btn);
    });
  }

  function updateStats(tabs) {
    document.getElementById('tabCount').textContent = tabs.length;
    document.getElementById('totalCount').textContent = state.tabs.length;
    document.getElementById('windowCount').textContent = state.windows.length;

    const domains = new Set();
    tabs.forEach(t => {
      try { domains.add(new URL(t.url).hostname); } catch(e) {}
    });
    document.getElementById('domainCount').textContent = domains.size;
  }

  function updateClock() {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    document.getElementById('timeDisplay').textContent = `${h}:${m}`;

    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    document.getElementById('dateDisplay').textContent =
      `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
  }

  function updateGreeting() {
    const h = new Date().getHours();
    let greeting = 'Good evening';
    if (h < 6) greeting = 'Late night';
    else if (h < 12) greeting = 'Good morning';
    else if (h < 18) greeting = 'Good afternoon';
    document.getElementById('greeting').textContent = greeting + ' ☀️';
  }

  function getTimeAgo(timestamp) {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  function createParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDuration = `${8 + Math.random() * 12}s`;
      p.style.animationDelay = `${Math.random() * 10}s`;
      p.style.width = p.style.height = `${2 + Math.random() * 3}px`;
      const colors = ['#8b5cf6', '#ec4899', '#3b82f6', '#a78bfa'];
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      container.appendChild(p);
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }
});
