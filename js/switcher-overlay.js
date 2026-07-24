// Mirrors the Morandi palette defined in css/newtab.css theme blocks.
// Duplicated in js/switcher.js and js/newtab.js since these are independent
// injected/standalone scripts with no shared module system.
const SWITCHER_THEME_COLORS = {
  violet:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(30,41,59,.97)',panelBg2:'rgba(15,23,42,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#6366f1',accentLight:'#818cf8',pink:'#f472b6',accentGlow:'rgba(99,102,241,.18)',accentBg:'rgba(99,102,241,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(99,102,241,.25)'},
  ocean:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(30,41,59,.97)',panelBg2:'rgba(15,23,42,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#38bdf8',accentLight:'#7dd3fc',pink:'#c084fc',accentGlow:'rgba(56,189,248,.18)',accentBg:'rgba(56,189,248,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(56,189,248,.25)'},
  rose:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(28,21,37,.97)',panelBg2:'rgba(17,24,39,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#f472b6',accentLight:'#f9a8d4',pink:'#8b5cf6',accentGlow:'rgba(244,114,182,.18)',accentBg:'rgba(244,114,182,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(244,114,182,.25)'},
  emerald:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(20,83,45,.97)',panelBg2:'rgba(5,46,22,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#22c55e',accentLight:'#4ade80',pink:'#86efac',accentGlow:'rgba(34,197,94,.18)',accentBg:'rgba(34,197,94,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(34,197,94,.25)'},
  galaxy:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(24,24,27,.97)',panelBg2:'rgba(9,9,11,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#7c3aed',accentLight:'#8b5cf6',pink:'#00e0ff',accentGlow:'rgba(124,58,237,.2)',accentBg:'rgba(124,58,237,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(124,58,237,.3)'},
  aurora:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(37,37,38,.97)',panelBg2:'rgba(30,30,30,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#007acc',accentLight:'#3ba0e0',pink:'#569cd6',accentGlow:'rgba(0,122,204,.18)',accentBg:'rgba(0,122,204,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(0,122,204,.3)'},
  lightViolet:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(243,232,255,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#a855f7',accentLight:'#c084fc',pink:'#d8b4fe',accentGlow:'rgba(168,85,247,.12)',accentBg:'rgba(168,85,247,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(168,85,247,.3)'},
  lightBlue:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(224,242,254,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#38bdf8',accentLight:'#7dd3fc',pink:'#bae6fd',accentGlow:'rgba(56,189,248,.12)',accentBg:'rgba(56,189,248,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(56,189,248,.3)'},
  lightRose:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(253,242,248,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#ec4899',accentLight:'#f472b6',pink:'#fbcfe8',accentGlow:'rgba(236,72,153,.12)',accentBg:'rgba(236,72,153,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(236,72,153,.3)'},
  lightEmerald:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(236,253,245,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#10b981',accentLight:'#6ee7b7',pink:'#a7f3d0',accentGlow:'rgba(16,185,129,.12)',accentBg:'rgba(16,185,129,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(16,185,129,.3)'},
  lightAmber:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(255,251,235,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#fbbf24',accentLight:'#fcd34d',pink:'#f59e0b',accentGlow:'rgba(251,191,36,.12)',accentBg:'rgba(251,191,36,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(251,191,36,.3)'},
  lightSlate:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(248,249,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#495057',accentLight:'#6c757d',pink:'#adb5bd',accentGlow:'rgba(73,80,87,.1)',accentBg:'rgba(73,80,87,.07)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(73,80,87,.3)'},
  lightGalaxy:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(243,232,255,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#9333ea',accentLight:'#c084fc',pink:'#d8b4fe',accentGlow:'rgba(147,51,234,.12)',accentBg:'rgba(147,51,234,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(147,51,234,.3)'},
  pureWhite:{overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#333333',accentLight:'#555555',pink:'#666666',accentGlow:'rgba(0,0,0,.06)',accentBg:'rgba(0,0,0,.03)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(0,0,0,.15)'},
  whiteBlack:{overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.12)',borderSoft:'rgba(0,0,0,.08)',accent:'#111111',accentLight:'#333333',pink:'#444444',accentGlow:'rgba(0,0,0,.06)',accentBg:'rgba(0,0,0,.03)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.88)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(0,0,0,.2)'},
  whiteRainbow:{overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b5cf6',accentLight:'#a78bfa',pink:'#ec4899',accentGlow:'rgba(139,92,246,.08)',accentBg:'rgba(139,92,246,.04)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,92,246,.2)'},
  pureBlack:{overlayBg:'rgba(0,0,0,.6)',panelBg1:'rgba(10,10,10,.97)',panelBg2:'rgba(0,0,0,.97)',border:'rgba(255,255,255,.12)',borderSoft:'rgba(255,255,255,.06)',accent:'#ffffff',accentLight:'#e0e0e0',pink:'#cccccc',accentGlow:'rgba(255,255,255,.08)',accentBg:'rgba(255,255,255,.04)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(255,255,255,.15)'},
  blackRainbow:{overlayBg:'rgba(0,0,0,.6)',panelBg1:'rgba(10,10,10,.97)',panelBg2:'rgba(0,0,0,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#a78bfa',accentLight:'#c4b5fd',pink:'#f472b6',accentGlow:'rgba(167,139,250,.12)',accentBg:'rgba(167,139,250,.06)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(167,139,250,.2)'},
  nord:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(59,66,82,.97)',panelBg2:'rgba(46,52,64,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#88c0d0',accentLight:'#8fbcbb',pink:'#b48ead',accentGlow:'rgba(136,192,208,.18)',accentBg:'rgba(136,192,208,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(136,192,208,.25)'},
  catppuccin:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(24,24,37,.97)',panelBg2:'rgba(30,30,46,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#cba6f7',accentLight:'#b4befe',pink:'#f5c2e7',accentGlow:'rgba(203,166,247,.18)',accentBg:'rgba(203,166,247,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(205,214,244,.9)',textSoft:'rgba(205,214,244,.75)',textDim:'rgba(205,214,244,.25)',textFaint:'rgba(205,214,244,.15)',scrollbar:'rgba(203,166,247,.25)'},
  sunset:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(45,29,22,.97)',panelBg2:'rgba(28,19,16,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#fb923c',accentLight:'#fdba74',pink:'#f43f5e',accentGlow:'rgba(251,146,60,.18)',accentBg:'rgba(251,146,60,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,232,214,.9)',textSoft:'rgba(255,232,214,.75)',textDim:'rgba(255,232,214,.25)',textFaint:'rgba(255,232,214,.15)',scrollbar:'rgba(251,146,60,.25)'},
  peach:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(255,253,251,.98)',panelBg2:'rgba(255,243,236,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#ff8a65',accentLight:'#ffab91',pink:'#fb7185',accentGlow:'rgba(255,138,101,.12)',accentBg:'rgba(255,138,101,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(255,138,101,.3)'},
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
