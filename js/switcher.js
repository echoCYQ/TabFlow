document.addEventListener('DOMContentLoaded', async () => {
  const body = document.getElementById('body');
  const search = document.getElementById('search');
  const sw = document.getElementById('sw');
  let flatTabs = [];
  let selectedIndex = 0;
  let windows = [];
  let thumbnails = {};
  let altWasDown = true;

  async function load() {
    const [winsRes, thumbRes] = await Promise.all([
      msg({ action: 'getAllWindows' }),
      msg({ action: 'getThumbnails' })
    ]);
    windows = (winsRes.windows || []).filter(w => w.type === 'normal');
    thumbnails = thumbRes?.thumbnails || {};
    render();
  }

  function msg(data) { return new Promise(r => chrome.runtime.sendMessage(data, r)); }

  function closeSwitcher() {
    sw.classList.add('closing');
    setTimeout(() => msg({ action: 'closeSwitcher' }), 180);
  }

  // Alt release = close
  document.addEventListener('keyup', e => {
    if (e.key === 'Alt' && altWasDown) {
      closeSwitcher();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Alt') altWasDown = true;
  });
  // If user clicks search, disable alt-release-close
  search.addEventListener('focus', () => { altWasDown = false; });

  function render() {
    const q = search.value.toLowerCase();
    body.innerHTML = '';
    flatTabs = [];
    let globalIdx = 0;

    if (!windows.length) { body.innerHTML = '<div class="sw-empty">没有打开的窗口</div>'; return; }

    windows.forEach((win, wIdx) => {
      let tabs = win.tabs || [];
      if (q) tabs = tabs.filter(t => (t.title||'').toLowerCase().includes(q) || (t.url||'').toLowerCase().includes(q));
      if (!tabs.length) return;

      const label = document.createElement('div');
      label.className = 'sw-win-label';
      label.textContent = `窗口 ${wIdx + 1}${win.focused ? ' (当前)' : ''} — ${tabs.length} 个标签`;
      body.appendChild(label);

      const grid = document.createElement('div');
      grid.className = 'sw-grid';

      tabs.forEach((tab) => {
        const idx = globalIdx++;
        flatTabs.push(tab);

        const card = document.createElement('div');
        card.className = 'sw-card';
        if (tab.active) card.classList.add('is-active');
        if (idx === selectedIndex) card.classList.add('selected');
        card.style.animationDelay = `${idx * 0.03}s`;
        card.dataset.idx = idx;

        const thumb = thumbnails[tab.id];
        const faviconUrl = getFavicon(tab);

        card.innerHTML = `
          <div class="sw-thumb">
            ${thumb ? `<img src="${thumb}"/>` : `<div class="sw-thumb-ph">🌐</div>`}
            <span class="sw-card-active">当前</span>
            <button class="sw-card-close">&times;</button>
          </div>
          <div class="sw-card-footer">
            <img class="sw-card-icon" src="${faviconUrl}" onerror="this.style.display='none'"/>
            <span class="sw-card-title">${esc(tab.title || '新标签页')}</span>
            ${idx < 9 ? `<span class="sw-card-idx">${idx + 1}</span>` : ''}
          </div>`;

        card.addEventListener('click', e => {
          if (e.target.closest('.sw-card-close')) {
            e.stopPropagation();
            msg({ action: 'closeTab', tabId: tab.id });
            card.style.transform = 'scale(.85)'; card.style.opacity = '0';
            setTimeout(() => card.remove(), 180);
            return;
          }
          msg({ action: 'switchToTab', tabId: tab.id, windowId: tab.windowId || win.id });
        });

        grid.appendChild(card);
      });

      body.appendChild(grid);
    });

    if (!flatTabs.length) body.innerHTML = '<div class="sw-empty">没有匹配的标签页</div>';
  }

  function getFavicon(tab) {
    if (tab.favIconUrl && tab.favIconUrl.startsWith('http')) return tab.favIconUrl;
    try { return `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=32`; } catch(e){}
    return '';
  }

  function updateSelection() {
    body.querySelectorAll('.sw-card').forEach(el => {
      const i = +el.dataset.idx;
      if (i === selectedIndex) {
        el.classList.add('selected');
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        el.classList.remove('selected');
      }
    });
  }

  search.addEventListener('input', () => { selectedIndex = 0; render(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeSwitcher(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      if (flatTabs.length) { selectedIndex = (selectedIndex + 1) % flatTabs.length; updateSelection(); }
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault();
      if (flatTabs.length) { selectedIndex = (selectedIndex - 1 + flatTabs.length) % flatTabs.length; updateSelection(); }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const t = flatTabs[selectedIndex];
      if (t) msg({ action: 'switchToTab', tabId: t.id, windowId: t.windowId });
      return;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key >= '1' && e.key <= '9' && document.activeElement !== search) {
      const t = flatTabs[+e.key - 1];
      if (t) msg({ action: 'switchToTab', tabId: t.id, windowId: t.windowId });
    }
  });

  function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

  await load();
  search.focus();
});
