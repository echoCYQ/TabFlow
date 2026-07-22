// Mirrors the Morandi palette defined in css/newtab.css theme blocks.
// Duplicated in js/switcher.js and js/newtab.js since these are independent
// injected/standalone scripts with no shared module system.
const SWITCHER_THEME_COLORS = {
  violet:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(28,26,38,.97)',panelBg2:'rgba(22,20,30,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#9582a8',accentLight:'#b3a4c2',pink:'#c4a0aa',accentGlow:'rgba(149,130,168,.15)',accentBg:'rgba(149,130,168,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(149,130,168,.2)'},
  ocean:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(20,31,36,.97)',panelBg2:'rgba(16,24,28,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#7ea8a8',accentLight:'#9bbcbc',pink:'#8fb0bd',accentGlow:'rgba(126,168,168,.15)',accentBg:'rgba(126,168,168,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(126,168,168,.2)'},
  rose:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(32,22,25,.97)',panelBg2:'rgba(26,18,20,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#b08a8e',accentLight:'#c6a4a7',pink:'#caa0ab',accentGlow:'rgba(176,138,142,.15)',accentBg:'rgba(176,138,142,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(176,138,142,.2)'},
  emerald:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(19,30,23,.97)',panelBg2:'rgba(15,23,18,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#7ea896',accentLight:'#9bbcae',pink:'#9bc0ad',accentGlow:'rgba(126,168,150,.15)',accentBg:'rgba(126,168,150,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(126,168,150,.2)'},
  galaxy:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(26,21,36,.97)',panelBg2:'rgba(20,16,28,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#a89abc',accentLight:'#c0b4d0',pink:'#c9a3b4',accentGlow:'rgba(168,154,188,.18)',accentBg:'rgba(168,154,188,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(168,154,188,.25)'},
  aurora:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(22,21,31,.97)',panelBg2:'rgba(16,16,24,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#8f92c0',accentLight:'#adb0d4',pink:'#c9a3b4',accentGlow:'rgba(143,146,192,.16)',accentBg:'rgba(143,146,192,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(143,146,192,.25)'},
  lightViolet:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(242,239,245,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#9582a8',accentLight:'#b3a4c2',pink:'#c4a0aa',accentGlow:'rgba(149,130,168,.12)',accentBg:'rgba(149,130,168,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(149,130,168,.25)'},
  lightBlue:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(238,243,243,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#7ea8a8',accentLight:'#9bbcbc',pink:'#8fb0bd',accentGlow:'rgba(126,168,168,.12)',accentBg:'rgba(126,168,168,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(126,168,168,.25)'},
  lightRose:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(245,238,239,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#b08a8e',accentLight:'#c6a4a7',pink:'#caa0ab',accentGlow:'rgba(176,138,142,.12)',accentBg:'rgba(176,138,142,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(176,138,142,.25)'},
  lightEmerald:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(238,243,239,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#7ea896',accentLight:'#9bbcae',pink:'#9bc0ad',accentGlow:'rgba(126,168,150,.12)',accentBg:'rgba(126,168,150,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(126,168,150,.25)'},
  lightAmber:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(245,241,234,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#b09a7e',accentLight:'#c6b49a',pink:'#c9b58f',accentGlow:'rgba(176,154,126,.12)',accentBg:'rgba(176,154,126,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(176,154,126,.25)'},
  lightSlate:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(241,239,237,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8c8278',accentLight:'#a89e94',pink:'#a89e94',accentGlow:'rgba(140,130,120,.1)',accentBg:'rgba(140,130,120,.07)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(140,130,120,.25)'},
  lightGalaxy:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(244,241,247,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#a89abc',accentLight:'#c0b4d0',pink:'#c9a3b4',accentGlow:'rgba(168,154,188,.12)',accentBg:'rgba(168,154,188,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(168,154,188,.25)'},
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
