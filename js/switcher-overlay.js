window.__tabflowBuild = function(data) {
  if (document.getElementById('tabflow-switcher-root')) return;

  const GROUP_COLORS = {grey:'#9ca3af',blue:'#3b82f6',red:'#ef4444',yellow:'#eab308',green:'#22c55e',pink:'#ec4899',purple:'#a855f7',cyan:'#06b6d4',orange:'#f97316'};
  const windows = data.windows || [];
  const tabGroups = data.tabGroups || [];
  const settings = data.settings || {};
  const altRelease = settings.altReleaseClose !== false;
  let selWinIdx = windows.findIndex(w => w.focused);
  if (selWinIdx < 0) selWinIdx = 0;
  let selGroupId = null;
  let selTabIdx = 0;
  let altDown = true;
  let dragTabId = null;
  let dragSrcWinId = null;

  const root = document.createElement('div');
  root.id = 'tabflow-switcher-root';
  root.innerHTML = `
    <div class="tf-panel tf-panel-3col">
      <div class="tf-header">
        <div class="tf-title">TabFlow</div>
        <input class="tf-search" type="text" placeholder="搜索标签页..." autofocus/>
        <div class="tf-hint"><b>↑↓</b> 导航 &nbsp; <b>←→</b> 窗口 &nbsp; <b>Enter</b> 切换 &nbsp; <b>Esc</b> 关闭</div>
      </div>
      <div class="tf-columns">
        <div class="tf-col tf-col-groups" id="tfColGroups">
          <div class="tf-col-title">标签组</div>
          <div class="tf-col-body" id="tfGroupList"></div>
        </div>
        <div class="tf-col tf-col-windows" id="tfColWindows">
          <div class="tf-col-title">窗口</div>
          <div class="tf-col-body" id="tfWindowList"></div>
        </div>
        <div class="tf-col tf-col-tabs" id="tfColTabs">
          <div class="tf-col-title" id="tfTabsTitle">标签页</div>
          <div class="tf-col-body" id="tfTabList"></div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(root);

  const search = root.querySelector('.tf-search');
  const groupList = root.querySelector('#tfGroupList');
  const windowList = root.querySelector('#tfWindowList');
  const tabList = root.querySelector('#tfTabList');
  const tabsTitle = root.querySelector('#tfTabsTitle');
  root.addEventListener('click', e => { if (e.target === root) closeSw(); });

  function getVisibleTabs() {
    const q = search.value.toLowerCase();
    let tabs = [];
    if (selGroupId !== null) {
      windows.forEach(w => {
        (w.tabs||[]).forEach(t => { if (t.groupId === selGroupId) tabs.push(t); });
      });
    } else {
      const win = windows[selWinIdx];
      if (win) tabs = [...(win.tabs||[])];
    }
    if (q) tabs = tabs.filter(t => (t.title||'').toLowerCase().includes(q) || (t.url||'').toLowerCase().includes(q));
    return tabs;
  }

  function renderGroups() {
    groupList.innerHTML = '';
    if (!tabGroups.length) {
      groupList.innerHTML = '<div class="tf-col-empty">无标签组</div>';
      return;
    }
    tabGroups.forEach((g, i) => {
      const color = GROUP_COLORS[g.color] || GROUP_COLORS.grey;
      const title = (g.title && g.title.trim()) ? g.title : `组 ${i+1}`;
      let count = 0;
      windows.forEach(w => (w.tabs||[]).forEach(t => { if (t.groupId === g.id) count++; }));
      if (!count) return;
      const item = document.createElement('div');
      item.className = 'tf-group-item' + (selGroupId === g.id ? ' active' : '');
      item.dataset.groupId = g.id;
      item.innerHTML = `<span class="tf-group-dot" style="background:${color}"></span><span class="tf-group-name">${esc(title)}</span><span class="tf-group-count">${count}</span>`;
      item.addEventListener('click', () => {
        selGroupId = selGroupId === g.id ? null : g.id;
        selTabIdx = 0;
        render();
      });
      item.addEventListener('dragover', e => { e.preventDefault(); item.classList.add('tf-drop-target'); });
      item.addEventListener('dragleave', () => item.classList.remove('tf-drop-target'));
      item.addEventListener('drop', e => {
        e.preventDefault(); item.classList.remove('tf-drop-target');
        if (dragTabId) {
          chrome.runtime.sendMessage({action:'moveTabToGroup',tabId:dragTabId,groupId:g.id});
          setTimeout(() => closeSw(), 300);
        }
      });
      groupList.appendChild(item);
    });
  }

  function renderWindows() {
    windowList.innerHTML = '';
    windows.forEach((win, i) => {
      const tabCount = (win.tabs||[]).length;
      const item = document.createElement('div');
      item.className = 'tf-win-item' + (selGroupId === null && i === selWinIdx ? ' active' : '');
      item.dataset.winIdx = i;
      item.innerHTML = `
        <div class="tf-win-item-icon">${win.focused ? '★' : '◇'}</div>
        <div class="tf-win-item-info">
          <span class="tf-win-item-name">窗口 ${i+1}${win.focused ? ' (当前)' : ''}</span>
          <span class="tf-win-item-count">${tabCount} 个标签</span>
        </div>`;
      item.addEventListener('click', () => {
        selGroupId = null;
        selWinIdx = i;
        selTabIdx = 0;
        render();
      });
      item.addEventListener('dragover', e => { e.preventDefault(); item.classList.add('tf-drop-target'); });
      item.addEventListener('dragleave', () => item.classList.remove('tf-drop-target'));
      item.addEventListener('drop', e => {
        e.preventDefault(); item.classList.remove('tf-drop-target');
        if (dragTabId && dragSrcWinId !== win.id) {
          chrome.runtime.sendMessage({action:'moveTab',tabId:dragTabId,windowId:win.id,index:-1});
          setTimeout(() => closeSw(), 300);
        }
      });
      windowList.appendChild(item);
    });
  }

  function renderTabs() {
    const tabs = getVisibleTabs();
    tabList.innerHTML = '';
    if (selGroupId !== null) {
      const g = tabGroups.find(g => g.id === selGroupId);
      tabsTitle.textContent = g ? (g.title || '标签组') : '标签组';
    } else {
      const win = windows[selWinIdx];
      tabsTitle.textContent = win ? `窗口 ${selWinIdx+1}${win.focused?' (当前)':''}` : '标签页';
    }
    if (!tabs.length) {
      tabList.innerHTML = '<div class="tf-col-empty">没有匹配的标签页</div>';
      return;
    }
    if (selTabIdx >= tabs.length) selTabIdx = tabs.length - 1;
    tabs.forEach((tab, i) => {
      let domain = '';
      try { domain = new URL(tab.url).hostname; } catch(e) {}
      const fav = getFav(tab);
      const item = document.createElement('div');
      item.className = 'tf-tab-item' + (i === selTabIdx ? ' selected' : '') + (tab.active ? ' is-active' : '');
      item.dataset.idx = i;
      item.draggable = true;
      item.innerHTML = `
        <img class="tf-tab-fav" src="${fav}" onerror="this.style.display='none'" />
        <div class="tf-tab-info">
          <div class="tf-tab-name">${esc((tab.title||'').substring(0,60))}</div>
          <div class="tf-tab-url">${esc(domain)}</div>
        </div>
        ${tab.active ? '<span class="tf-tab-active-badge">活跃</span>' : ''}
        <button class="tf-tab-close">&times;</button>`;

      item.addEventListener('dragstart', e => {
        dragTabId = tab.id;
        dragSrcWinId = tab.windowId;
        e.dataTransfer.setData('text/plain', JSON.stringify({tabId:tab.id}));
        item.classList.add('tf-dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      item.addEventListener('dragend', () => {
        item.classList.remove('tf-dragging');
        dragTabId = null; dragSrcWinId = null;
      });
      item.addEventListener('dragover', e => {
        e.preventDefault();
        item.classList.add('tf-drop-target');
      });
      item.addEventListener('dragleave', () => item.classList.remove('tf-drop-target'));
      item.addEventListener('drop', e => {
        e.preventDefault(); e.stopPropagation();
        item.classList.remove('tf-drop-target');
        if (dragTabId && dragTabId !== tab.id) {
          chrome.runtime.sendMessage({action:'moveTab',tabId:dragTabId,windowId:tab.windowId,index:tab.index});
          setTimeout(() => closeSw(), 300);
        }
      });
      item.addEventListener('click', e => {
        if (e.target.closest('.tf-tab-close')) {
          e.stopPropagation();
          chrome.runtime.sendMessage({action:'closeTab',tabId:tab.id});
          item.classList.add('tf-removing');
          setTimeout(() => { item.remove(); }, 200);
          return;
        }
        chrome.runtime.sendMessage({action:'switchToTab',tabId:tab.id,windowId:tab.windowId});
        closeSw();
      });
      tabList.appendChild(item);
    });
  }

  function render() {
    renderGroups();
    renderWindows();
    renderTabs();
  }

  function updSel() {
    tabList.querySelectorAll('.tf-tab-item').forEach(el => {
      const i = +el.dataset.idx;
      el.classList.toggle('selected', i === selTabIdx);
      if (i === selTabIdx) el.scrollIntoView({block:'nearest',behavior:'smooth'});
    });
  }

  function closeSw() {
    root.classList.add('closing');
    chrome.runtime.sendMessage({action:'closeSwitcher'});
    document.removeEventListener('keydown', onKD, true);
    document.removeEventListener('keyup', onKU, true);
    setTimeout(() => { if (root.parentNode) root.remove(); }, 250);
  }

  function onKD(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSw(); return; }
    const tabs = getVisibleTabs();
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault(); e.stopPropagation();
      if (tabs.length) { selTabIdx = (selTabIdx + 1) % tabs.length; updSel(); }
      return;
    }
    if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault(); e.stopPropagation();
      if (tabs.length) { selTabIdx = (selTabIdx - 1 + tabs.length) % tabs.length; updSel(); }
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault(); e.stopPropagation();
      if (selGroupId !== null) { selGroupId = null; } else { selWinIdx = (selWinIdx + 1) % windows.length; }
      selTabIdx = 0; render();
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault(); e.stopPropagation();
      if (selGroupId !== null) { selGroupId = null; } else { selWinIdx = (selWinIdx - 1 + windows.length) % windows.length; }
      selTabIdx = 0; render();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault(); e.stopPropagation();
      const t = tabs[selTabIdx];
      if (t) { chrome.runtime.sendMessage({action:'switchToTab',tabId:t.id,windowId:t.windowId}); closeSw(); }
      return;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key >= '1' && e.key <= '9' && document.activeElement !== search) {
      const t = tabs[+e.key - 1];
      if (t) { chrome.runtime.sendMessage({action:'switchToTab',tabId:t.id,windowId:t.windowId}); closeSw(); }
    }
  }

  function onKU(e) {
    if (!altRelease) return;
    if ((e.key === 'Alt' || e.key === 'Control' || e.key === 'Shift' || e.key === 'Meta') && altDown) closeSw();
  }

  document.addEventListener('keydown', onKD, true);
  document.addEventListener('keyup', onKU, true);
  search.addEventListener('focus', () => { altDown = false; });
  search.addEventListener('blur', () => { altDown = true; });
  search.addEventListener('input', () => { selTabIdx = 0; renderTabs(); });

  render();
  setTimeout(() => search.focus(), 50);

  function getFav(tab) {
    if (tab.favIconUrl && tab.favIconUrl.startsWith('http')) return tab.favIconUrl;
    try { return `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=32`; } catch(e){}
    return '';
  }
  function esc(s) { const d = document.createElement('div'); d.textContent = s||''; return d.innerHTML; }
};
