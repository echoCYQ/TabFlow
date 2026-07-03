(() => {
  let overlay = null;
  let selectedIndex = 0;
  let allTabs = [];

  chrome.runtime.onMessage.addListener((message) => {
    if (message.action === 'toggleOverlay') {
      if (overlay) {
        closeOverlay();
      } else {
        showOverlay(message.tabs, message.windows, message.currentTabId);
      }
    }
  });

  function showOverlay(tabs, windows, currentTabId) {
    allTabs = tabs;
    selectedIndex = tabs.findIndex(t => t.id === currentTabId);
    if (selectedIndex < 0) selectedIndex = 0;

    overlay = document.createElement('div');
    overlay.id = 'tabflow-overlay';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeOverlay();
    });

    const panel = document.createElement('div');
    panel.id = 'tabflow-panel';

    const header = document.createElement('div');
    header.className = 'tabflow-header';
    header.innerHTML = `
      <div class="tabflow-title">TabFlow</div>
      <input class="tabflow-search" type="text" placeholder="Search tabs... (type to filter)" autofocus />
      <div class="tabflow-shortcuts">
        <span class="tabflow-key">↑↓</span> Navigate
        <span class="tabflow-key">Enter</span> Switch
        <span class="tabflow-key">Esc</span> Close
      </div>
    `;
    panel.appendChild(header);

    const searchInput = header.querySelector('.tabflow-search');
    searchInput.addEventListener('input', (e) => {
      renderTabs(panel, windows, e.target.value, currentTabId);
    });

    renderTabs(panel, windows, '', currentTabId);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    setTimeout(() => searchInput.focus(), 100);

    document.addEventListener('keydown', handleKeyDown);
  }

  function renderTabs(panel, windows, filter, currentTabId) {
    const existing = panel.querySelectorAll('.tabflow-window-section');
    existing.forEach(el => el.remove());

    const lowerFilter = filter.toLowerCase();

    windows.forEach((win, wIdx) => {
      const filteredTabs = win.tabs.filter(t =>
        !filter || t.title.toLowerCase().includes(lowerFilter) || t.url.toLowerCase().includes(lowerFilter)
      );
      if (filteredTabs.length === 0) return;

      const section = document.createElement('div');
      section.className = 'tabflow-window-section';

      const label = document.createElement('div');
      label.className = 'tabflow-window-label';
      label.innerHTML = `
        <span class="tabflow-window-badge">${wIdx + 1}</span>
        <span>Window ${wIdx + 1} — ${filteredTabs.length} tab${filteredTabs.length > 1 ? 's' : ''}</span>
      `;
      section.appendChild(label);

      const grid = document.createElement('div');
      grid.className = 'tabflow-grid';

      filteredTabs.forEach((tab, idx) => {
        const card = document.createElement('div');
        card.className = 'tabflow-card';
        if (tab.id === currentTabId) card.classList.add('active');
        card.style.animationDelay = `${idx * 0.04}s`;

        const globalIdx = allTabs.findIndex(t => t.id === tab.id);
        if (globalIdx === selectedIndex) card.classList.add('selected');

        let domain = '';
        try { domain = new URL(tab.url).hostname; } catch(e) { domain = tab.url; }

        card.innerHTML = `
          <img class="tabflow-card-favicon" src="${tab.favIconUrl || `chrome://favicon/size/32/${tab.url}`}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%238b5cf6%22><rect width=%2224%22 height=%2224%22 rx=%224%22 fill=%22%231a1a2e%22/><text x=%2212%22 y=%2217%22 text-anchor=%22middle%22 font-size=%2214%22 fill=%22%238b5cf6%22>${(tab.title || '?')[0]}</text></svg>'" />
          <div class="tabflow-card-info">
            <div class="tabflow-card-title">${escapeHtml(tab.title || 'New Tab')}</div>
            <div class="tabflow-card-url">${escapeHtml(domain)}</div>
          </div>
          <button class="tabflow-card-close" title="Close tab">×</button>
          ${globalIdx < 9 ? `<span class="tabflow-card-index">${globalIdx + 1}</span>` : ''}
        `;

        card.addEventListener('click', (e) => {
          if (e.target.closest('.tabflow-card-close')) {
            e.stopPropagation();
            chrome.runtime.sendMessage({ action: 'closeTab', tabId: tab.id });
            card.style.transform = 'scale(0.8)';
            card.style.opacity = '0';
            setTimeout(() => card.remove(), 200);
            return;
          }
          switchToTab(tab.id, win.id);
        });

        grid.appendChild(card);
      });

      section.appendChild(grid);
      panel.appendChild(section);
    });
  }

  function switchToTab(tabId, windowId) {
    chrome.runtime.sendMessage({ action: 'switchToTab', tabId, windowId });
    closeOverlay();
  }

  function closeOverlay() {
    if (!overlay) return;
    overlay.classList.add('closing');
    const panel = overlay.querySelector('#tabflow-panel');
    if (panel) panel.classList.add('closing');
    document.removeEventListener('keydown', handleKeyDown);
    setTimeout(() => {
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null;
    }, 300);
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeOverlay();
      return;
    }
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % allTabs.length;
      updateSelection();
    }
    if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + allTabs.length) % allTabs.length;
      updateSelection();
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const tab = allTabs[selectedIndex];
      if (tab) switchToTab(tab.id, tab.windowId);
    }
    if (e.key >= '1' && e.key <= '9' && !e.ctrlKey && !e.metaKey) {
      const idx = parseInt(e.key) - 1;
      if (idx < allTabs.length) {
        const tab = allTabs[idx];
        switchToTab(tab.id, tab.windowId);
      }
    }
  }

  function updateSelection() {
    if (!overlay) return;
    const cards = overlay.querySelectorAll('.tabflow-card');
    cards.forEach((card, i) => {
      const tabId = allTabs[i]?.id;
      const globalIdx = allTabs.findIndex(t => t.id === tabId);
      if (i === selectedIndex || globalIdx === selectedIndex) {
        card.classList.add('selected');
        card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        card.classList.remove('selected');
      }
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
})();
