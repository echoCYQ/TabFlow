// Mirrors the Morandi palette defined in css/newtab.css theme blocks.
// Duplicated in js/switcher.js and js/newtab.js since these are independent
// injected/standalone scripts with no shared module system.
const SWITCHER_THEME_COLORS = {
  violet:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(29,26,48,.97)',panelBg2:'rgba(23,21,38,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#8b6bb3',accentLight:'#ab8ed1',pink:'#d68aa0',accentGlow:'rgba(139,107,179,.18)',accentBg:'rgba(139,107,179,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(139,107,179,.25)'},
  ocean:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(18,36,44,.97)',panelBg2:'rgba(15,30,36,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#3fa9c4',accentLight:'#6cc3da',pink:'#5fb8cf',accentGlow:'rgba(63,169,196,.18)',accentBg:'rgba(63,169,196,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(63,169,196,.25)'},
  rose:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(41,23,32,.97)',panelBg2:'rgba(33,19,26,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#c65d74',accentLight:'#dd8598',pink:'#dd8598',accentGlow:'rgba(198,93,116,.18)',accentBg:'rgba(198,93,116,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(198,93,116,.25)'},
  emerald:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(18,37,29,.97)',panelBg2:'rgba(15,30,24,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#4a9c7a',accentLight:'#72bd9d',pink:'#6bc2a0',accentGlow:'rgba(74,156,122,.18)',accentBg:'rgba(74,156,122,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(74,156,122,.25)'},
  galaxy:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(26,19,50,.97)',panelBg2:'rgba(21,15,40,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#8b6bd6',accentLight:'#ab93e6',pink:'#d68aa0',accentGlow:'rgba(139,107,214,.2)',accentBg:'rgba(139,107,214,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(139,107,214,.3)'},
  aurora:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(20,20,40,.97)',panelBg2:'rgba(16,16,28,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#6a72c9',accentLight:'#8f95d9',pink:'#c589b0',accentGlow:'rgba(106,114,201,.18)',accentBg:'rgba(106,114,201,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(106,114,201,.3)'},
  lightViolet:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(239,233,247,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b6bb3',accentLight:'#ab8ed1',pink:'#d68aa0',accentGlow:'rgba(139,107,179,.12)',accentBg:'rgba(139,107,179,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,107,179,.3)'},
  lightBlue:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(230,242,245,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#3fa9c4',accentLight:'#6cc3da',pink:'#5fb8cf',accentGlow:'rgba(63,169,196,.12)',accentBg:'rgba(63,169,196,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(63,169,196,.3)'},
  lightRose:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(248,235,238,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#c65d74',accentLight:'#dd8598',pink:'#dd8598',accentGlow:'rgba(198,93,116,.12)',accentBg:'rgba(198,93,116,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(198,93,116,.3)'},
  lightEmerald:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(231,245,238,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#4a9c7a',accentLight:'#72bd9d',pink:'#6bc2a0',accentGlow:'rgba(74,156,122,.12)',accentBg:'rgba(74,156,122,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(74,156,122,.3)'},
  lightAmber:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(250,241,224,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#c99a4a',accentLight:'#dcb877',pink:'#dcb877',accentGlow:'rgba(201,154,74,.12)',accentBg:'rgba(201,154,74,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(201,154,74,.3)'},
  lightSlate:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(239,233,224,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8a7862',accentLight:'#ab9a85',pink:'#ab9a85',accentGlow:'rgba(138,120,98,.1)',accentBg:'rgba(138,120,98,.07)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(138,120,98,.3)'},
  lightGalaxy:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(241,234,249,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b6bd6',accentLight:'#ab93e6',pink:'#c589b0',accentGlow:'rgba(139,107,214,.12)',accentBg:'rgba(139,107,214,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,107,214,.3)'},
};
function applySwitcherTheme(root, themeName) {
  const colors = SWITCHER_THEME_COLORS[themeName] || SWITCHER_THEME_COLORS.violet;
  Object.entries(colors).forEach(([key, val]) => {
    root.style.setProperty('--sw-' + key.replace(/([A-Z])/g, '-$1').toLowerCase(), val);
  });
}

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
  applySwitcherTheme(root, settings.theme);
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
