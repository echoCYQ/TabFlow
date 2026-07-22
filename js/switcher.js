// Mirrors the Morandi palette defined in css/newtab.css theme blocks.
// Duplicated in js/switcher-overlay.js and js/newtab.js (independent standalone scripts).
const SWITCHER_THEME_COLORS = {
  violet:{bg:'#171526',bgBlob1:'rgba(139,107,179,.12)',bgBlob2:'rgba(214,138,160,.07)',accent:'#8b6bb3',accentLight:'#ab8ed1',pink:'#d68aa0',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(139,107,179,.18)',scrollbar:'rgba(139,107,179,.3)',thumbBg:'#1d1a30',thumbPhBg:'linear-gradient(135deg,rgba(139,107,179,.08),rgba(29,26,48,.8))'},
  ocean:{bg:'#0f1e24',bgBlob1:'rgba(63,169,196,.12)',bgBlob2:'rgba(95,184,207,.07)',accent:'#3fa9c4',accentLight:'#6cc3da',pink:'#5fb8cf',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(63,169,196,.18)',scrollbar:'rgba(63,169,196,.3)',thumbBg:'#12242c',thumbPhBg:'linear-gradient(135deg,rgba(63,169,196,.08),rgba(18,36,44,.8))'},
  rose:{bg:'#21131a',bgBlob1:'rgba(198,93,116,.12)',bgBlob2:'rgba(221,133,152,.07)',accent:'#c65d74',accentLight:'#dd8598',pink:'#dd8598',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(198,93,116,.18)',scrollbar:'rgba(198,93,116,.3)',thumbBg:'#291720',thumbPhBg:'linear-gradient(135deg,rgba(198,93,116,.08),rgba(41,23,32,.8))'},
  emerald:{bg:'#0f1e18',bgBlob1:'rgba(74,156,122,.12)',bgBlob2:'rgba(107,194,160,.07)',accent:'#4a9c7a',accentLight:'#72bd9d',pink:'#6bc2a0',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(74,156,122,.18)',scrollbar:'rgba(74,156,122,.3)',thumbBg:'#12251d',thumbPhBg:'linear-gradient(135deg,rgba(74,156,122,.08),rgba(18,37,29,.8))'},
  galaxy:{bg:'#150f28',bgBlob1:'rgba(139,107,214,.14)',bgBlob2:'rgba(214,138,160,.09)',accent:'#8b6bd6',accentLight:'#ab93e6',pink:'#d68aa0',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(139,107,214,.22)',scrollbar:'rgba(139,107,214,.35)',thumbBg:'#1a1332',thumbPhBg:'linear-gradient(135deg,rgba(139,107,214,.1),rgba(26,19,50,.8))'},
  aurora:{bg:'#10101c',bgBlob1:'rgba(106,114,201,.12)',bgBlob2:'rgba(197,137,176,.07)',accent:'#6a72c9',accentLight:'#8f95d9',pink:'#c589b0',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(106,114,201,.18)',scrollbar:'rgba(106,114,201,.3)',thumbBg:'#141428',thumbPhBg:'linear-gradient(135deg,rgba(106,114,201,.1),rgba(20,20,40,.8))'},
  lightViolet:{bg:'#efe9f7',bgBlob1:'rgba(139,107,179,.07)',bgBlob2:'rgba(214,138,160,.05)',accent:'#8b6bb3',accentLight:'#ab8ed1',pink:'#d68aa0',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2c2438',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(139,107,179,.14)',scrollbar:'rgba(139,107,179,.32)',thumbBg:'#e5ddf0',thumbPhBg:'linear-gradient(135deg,rgba(139,107,179,.1),rgba(229,221,240,.9))'},
  lightBlue:{bg:'#e6f2f5',bgBlob1:'rgba(63,169,196,.07)',bgBlob2:'rgba(95,184,207,.05)',accent:'#3fa9c4',accentLight:'#6cc3da',pink:'#5fb8cf',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#142a30',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(63,169,196,.14)',scrollbar:'rgba(63,169,196,.32)',thumbBg:'#daedf1',thumbPhBg:'linear-gradient(135deg,rgba(63,169,196,.1),rgba(218,237,241,.9))'},
  lightRose:{bg:'#f8ebee',bgBlob1:'rgba(198,93,116,.07)',bgBlob2:'rgba(221,133,152,.05)',accent:'#c65d74',accentLight:'#dd8598',pink:'#dd8598',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#341620',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(198,93,116,.14)',scrollbar:'rgba(198,93,116,.32)',thumbBg:'#f2dde2',thumbPhBg:'linear-gradient(135deg,rgba(198,93,116,.1),rgba(242,221,226,.9))'},
  lightEmerald:{bg:'#e7f5ee',bgBlob1:'rgba(74,156,122,.07)',bgBlob2:'rgba(107,194,160,.05)',accent:'#4a9c7a',accentLight:'#72bd9d',pink:'#6bc2a0',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#142a1f',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(74,156,122,.14)',scrollbar:'rgba(74,156,122,.32)',thumbBg:'#dbeee2',thumbPhBg:'linear-gradient(135deg,rgba(74,156,122,.1),rgba(219,238,226,.9))'},
  lightAmber:{bg:'#faf1e0',bgBlob1:'rgba(201,154,74,.07)',bgBlob2:'rgba(220,184,119,.05)',accent:'#c99a4a',accentLight:'#dcb877',pink:'#dcb877',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#332711',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(201,154,74,.14)',scrollbar:'rgba(201,154,74,.32)',thumbBg:'#f4e6cc',thumbPhBg:'linear-gradient(135deg,rgba(201,154,74,.1),rgba(244,230,204,.9))'},
  lightSlate:{bg:'#efe9e0',bgBlob1:'rgba(138,120,98,.06)',bgBlob2:'rgba(171,154,133,.04)',accent:'#8a7862',accentLight:'#ab9a85',pink:'#ab9a85',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2d2721',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(138,120,98,.12)',scrollbar:'rgba(138,120,98,.32)',thumbBg:'#e5ddd0',thumbPhBg:'linear-gradient(135deg,rgba(138,120,98,.09),rgba(229,221,208,.9))'},
  lightGalaxy:{bg:'#f1eaf9',bgBlob1:'rgba(139,107,214,.07)',bgBlob2:'rgba(197,137,176,.05)',accent:'#8b6bd6',accentLight:'#ab93e6',pink:'#c589b0',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2c2438',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(139,107,214,.14)',scrollbar:'rgba(139,107,214,.32)',thumbBg:'#e5d9f0',thumbPhBg:'linear-gradient(135deg,rgba(139,107,214,.1),rgba(229,217,240,.9))'},
};
function applySwitcherTheme(themeName) {
  const colors = SWITCHER_THEME_COLORS[themeName] || SWITCHER_THEME_COLORS.violet;
  const root = document.documentElement.style;
  Object.entries(colors).forEach(([key, val]) => {
    root.setProperty('--sw-' + key.replace(/([A-Z])/g, '-$1').toLowerCase(), val);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const body = document.getElementById('body');
  const search = document.getElementById('search');
  const sw = document.getElementById('sw');
  let flatTabs = [], selectedIndex = 0, windows = [], thumbnails = {};
  let altReleaseClose = true;
  let altWasDown = true;

  try {
    const res = await msg({ action: 'getSettings' });
    if (res?.settings?.altReleaseClose === false) altReleaseClose = false;
    applySwitcherTheme(res?.settings?.theme);
  } catch(e) {}

  async function load() {
    const [winsRes, thumbRes] = await Promise.all([
      msg({ action: 'getAllWindows' }),
      msg({ action: 'getThumbnails' })
    ]);
    windows = (winsRes.windows || []).filter(w => w.type === 'normal');
    thumbnails = thumbRes?.thumbnails || {};
    render();
    // reload thumbnails after a delay (background may still be capturing)
    setTimeout(async () => {
      const r2 = await msg({ action: 'getThumbnails' });
      if (r2?.thumbnails) { thumbnails = r2.thumbnails; render(); }
    }, 1500);
  }

  function msg(data) { return new Promise(r => chrome.runtime.sendMessage(data, r)); }

  function closeSwitcher() {
    sw.classList.add('closing');
    setTimeout(() => msg({ action: 'closeSwitcher' }), 180);
  }

  document.addEventListener('keyup', e => {
    if (e.key === 'Alt' && altWasDown && altReleaseClose) closeSwitcher();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Alt') altWasDown = true; });
  search.addEventListener('focus', () => { altWasDown = false; });
  search.addEventListener('blur', () => { altWasDown = true; });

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

      tabs.forEach(tab => {
        const idx = globalIdx++;
        flatTabs.push(tab);
        const card = document.createElement('div');
        card.className = 'sw-card';
        if (tab.active) card.classList.add('is-active');
        if (idx === selectedIndex) card.classList.add('selected');
        card.style.animationDelay = `${idx * 0.03}s`;
        card.dataset.idx = idx;

        const thumb = thumbnails[tab.id];
        const fav = getFavicon(tab);

        card.innerHTML = `
          <div class="sw-thumb">
            ${thumb ? `<img src="${thumb}"/>` : `<div class="sw-thumb-ph"><img class="sw-ph-icon" src="${fav}" onerror="this.replaceWith(document.createTextNode('🌐'))"/></div>`}
            <span class="sw-card-active">当前</span>
            <button class="sw-card-close">&times;</button>
          </div>
          <div class="sw-card-footer">
            <img class="sw-card-icon" src="${fav}" onerror="this.style.display='none'"/>
            <span class="sw-card-title">${esc(tab.title || '新标签页')}</span>
            ${idx < 9 ? `<span class="sw-card-idx">${idx + 1}</span>` : ''}
          </div>`;

        // Drag support
        card.draggable = true;
        card.addEventListener('dragstart', e => {
          e.dataTransfer.setData('text/plain', JSON.stringify({ tabId: tab.id, windowId: tab.windowId || win.id }));
          card.classList.add('dragging');
        });
        card.addEventListener('dragend', () => card.classList.remove('dragging'));
        card.addEventListener('dragover', e => { e.preventDefault(); card.classList.add('drag-over'); });
        card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
        card.addEventListener('drop', e => {
          e.preventDefault();
          card.classList.remove('drag-over');
          try {
            const data = JSON.parse(e.dataTransfer.getData('text/plain'));
            if (data.tabId !== tab.id) {
              msg({ action: 'moveTab', tabId: data.tabId, windowId: tab.windowId || win.id, index: tab.index });
              setTimeout(load, 300);
            }
          } catch(err) {}
        });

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
    try { return `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=32`; } catch(e) {}
    return '';
  }

  function updateSelection() {
    body.querySelectorAll('.sw-card').forEach(el => {
      const i = +el.dataset.idx;
      el.classList.toggle('selected', i === selectedIndex);
      if (i === selectedIndex) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
