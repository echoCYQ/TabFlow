document.addEventListener('DOMContentLoaded', async () => {
  const body = document.getElementById('body');
  const search = document.getElementById('search');
  let allTabs = [];
  let flatTabs = [];
  let selectedIndex = 0;
  let windows = [];

  async function load() {
    const [tabsRes, winsRes] = await Promise.all([
      msg({ action: 'getAllTabs' }),
      msg({ action: 'getAllWindows' })
    ]);
    allTabs = tabsRes.tabs || [];
    windows = (winsRes.windows || []).filter(w => w.type === 'normal');
    render();
  }

  function msg(data) {
    return new Promise(r => chrome.runtime.sendMessage(data, r));
  }

  function render() {
    const q = search.value.toLowerCase();
    body.innerHTML = '';
    flatTabs = [];
    let globalIdx = 0;

    if (windows.length === 0) {
      body.innerHTML = '<div class="sw-empty">No windows open</div>';
      return;
    }

    windows.forEach((win, wIdx) => {
      let tabs = (win.tabs || []);
      if (q) {
        tabs = tabs.filter(t =>
          (t.title || '').toLowerCase().includes(q) ||
          (t.url || '').toLowerCase().includes(q)
        );
      }
      if (tabs.length === 0) return;

      const card = document.createElement('div');
      card.className = 'sw-window';
      card.style.animationDelay = `${wIdx * 0.06}s`;

      card.innerHTML = `
        <div class="sw-window-bar">
          <div class="sw-window-dots">
            <span class="sw-window-dot red"></span>
            <span class="sw-window-dot yellow"></span>
            <span class="sw-window-dot green"></span>
          </div>
          <span class="sw-window-label">Window ${wIdx + 1}${win.focused ? ' (Current)' : ''}</span>
          <span class="sw-window-badge">${tabs.length} tabs</span>
        </div>
      `;

      const list = document.createElement('div');
      list.className = 'sw-tab-list';

      tabs.forEach((tab, tIdx) => {
        const idx = globalIdx++;
        flatTabs.push(tab);

        let domain = '';
        try { domain = new URL(tab.url).hostname; } catch(e) { domain = tab.url || ''; }

        const el = document.createElement('div');
        el.className = 'sw-tab';
        if (tab.active) el.classList.add('active-tab');
        if (idx === selectedIndex) el.classList.add('selected');
        el.style.animationDelay = `${idx * 0.03}s`;
        el.dataset.idx = idx;

        el.innerHTML = `
          <img class="sw-tab-favicon"
               src="${tab.favIconUrl || ''}"
               onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22><rect width=%2224%22 height=%2224%22 rx=%226%22 fill=%22%231a1a2e%22/><text x=%2212%22 y=%2217%22 text-anchor=%22middle%22 font-size=%2212%22 fill=%22%238b5cf6%22>${encodeURIComponent((tab.title || '?')[0])}</text></svg>'" />
          <div class="sw-tab-info">
            <div class="sw-tab-title">${esc(tab.title || 'New Tab')}</div>
            <div class="sw-tab-url">${esc(domain)}</div>
          </div>
          <span class="sw-tab-active">ACTIVE</span>
          ${idx < 9 ? `<span class="sw-tab-idx">${idx + 1}</span>` : ''}
          <button class="sw-tab-close" title="Close">&times;</button>
        `;

        el.addEventListener('click', (e) => {
          if (e.target.closest('.sw-tab-close')) {
            e.stopPropagation();
            msg({ action: 'closeTab', tabId: tab.id });
            el.style.opacity = '0';
            el.style.transform = 'translateX(30px)';
            setTimeout(() => { el.remove(); }, 200);
            return;
          }
          msg({ action: 'switchToTab', tabId: tab.id, windowId: tab.windowId || win.id });
        });

        list.appendChild(el);
      });

      card.appendChild(list);
      body.appendChild(card);
    });

    if (flatTabs.length === 0) {
      body.innerHTML = '<div class="sw-empty">No matching tabs</div>';
    }
  }

  function updateSelection() {
    const tabs = body.querySelectorAll('.sw-tab');
    tabs.forEach(el => {
      const idx = parseInt(el.dataset.idx);
      if (idx === selectedIndex) {
        el.classList.add('selected');
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        el.classList.remove('selected');
      }
    });
  }

  search.addEventListener('input', () => {
    selectedIndex = 0;
    render();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      msg({ action: 'closeSwitcher' });
      return;
    }
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      if (flatTabs.length) {
        selectedIndex = (selectedIndex + 1) % flatTabs.length;
        updateSelection();
      }
      return;
    }
    if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault();
      if (flatTabs.length) {
        selectedIndex = (selectedIndex - 1 + flatTabs.length) % flatTabs.length;
        updateSelection();
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const tab = flatTabs[selectedIndex];
      if (tab) {
        msg({ action: 'switchToTab', tabId: tab.id, windowId: tab.windowId });
      }
      return;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key >= '1' && e.key <= '9' && document.activeElement !== search) {
      const idx = parseInt(e.key) - 1;
      if (idx < flatTabs.length) {
        const tab = flatTabs[idx];
        msg({ action: 'switchToTab', tabId: tab.id, windowId: tab.windowId });
      }
    }
  });

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }

  await load();
  search.focus();
});
