// Mirrors the Morandi palette defined in css/newtab.css theme blocks.
// Duplicated in js/switcher-overlay.js and js/newtab.js (independent standalone scripts).
const SWITCHER_THEME_COLORS = {
  violet:{bg:'#0f172a',bgBlob1:'rgba(99,102,241,.12)',bgBlob2:'rgba(244,114,182,.07)',accent:'#6366f1',accentLight:'#818cf8',pink:'#f472b6',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(99,102,241,.18)',scrollbar:'rgba(99,102,241,.3)',thumbBg:'#1e293b',thumbPhBg:'linear-gradient(135deg,rgba(99,102,241,.08),rgba(30,41,59,.8))'},
  ocean:{bg:'#0f172a',bgBlob1:'rgba(56,189,248,.12)',bgBlob2:'rgba(192,132,252,.07)',accent:'#38bdf8',accentLight:'#7dd3fc',pink:'#c084fc',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(56,189,248,.18)',scrollbar:'rgba(56,189,248,.3)',thumbBg:'#1e293b',thumbPhBg:'linear-gradient(135deg,rgba(56,189,248,.08),rgba(30,41,59,.8))'},
  rose:{bg:'#111827',bgBlob1:'rgba(244,114,182,.12)',bgBlob2:'rgba(139,92,246,.07)',accent:'#f472b6',accentLight:'#f9a8d4',pink:'#8b5cf6',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(244,114,182,.18)',scrollbar:'rgba(244,114,182,.3)',thumbBg:'#1c1525',thumbPhBg:'linear-gradient(135deg,rgba(244,114,182,.08),rgba(28,21,37,.8))'},
  emerald:{bg:'#052e16',bgBlob1:'rgba(34,197,94,.12)',bgBlob2:'rgba(134,239,172,.07)',accent:'#22c55e',accentLight:'#4ade80',pink:'#86efac',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(34,197,94,.18)',scrollbar:'rgba(34,197,94,.3)',thumbBg:'#14532d',thumbPhBg:'linear-gradient(135deg,rgba(34,197,94,.08),rgba(20,83,45,.8))'},
  galaxy:{bg:'#09090b',bgBlob1:'rgba(124,58,237,.14)',bgBlob2:'rgba(0,224,255,.09)',accent:'#7c3aed',accentLight:'#8b5cf6',pink:'#00e0ff',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(124,58,237,.22)',scrollbar:'rgba(124,58,237,.35)',thumbBg:'#18181b',thumbPhBg:'linear-gradient(135deg,rgba(124,58,237,.1),rgba(24,24,27,.8))'},
  aurora:{bg:'#1e1e1e',bgBlob1:'rgba(0,122,204,.12)',bgBlob2:'rgba(86,156,214,.07)',accent:'#007acc',accentLight:'#3ba0e0',pink:'#569cd6',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(0,122,204,.18)',scrollbar:'rgba(0,122,204,.3)',thumbBg:'#252526',thumbPhBg:'linear-gradient(135deg,rgba(0,122,204,.1),rgba(37,37,38,.8))'},
  lightViolet:{bg:'#f3e8ff',bgBlob1:'rgba(168,85,247,.07)',bgBlob2:'rgba(216,180,254,.05)',accent:'#a855f7',accentLight:'#c084fc',pink:'#d8b4fe',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2e1065',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(168,85,247,.14)',scrollbar:'rgba(168,85,247,.32)',thumbBg:'#ead5ff',thumbPhBg:'linear-gradient(135deg,rgba(168,85,247,.1),rgba(234,213,255,.9))'},
  lightBlue:{bg:'#e0f2fe',bgBlob1:'rgba(56,189,248,.07)',bgBlob2:'rgba(186,230,253,.05)',accent:'#38bdf8',accentLight:'#7dd3fc',pink:'#bae6fd',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#0c4a6e',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(56,189,248,.14)',scrollbar:'rgba(56,189,248,.32)',thumbBg:'#cde8f6',thumbPhBg:'linear-gradient(135deg,rgba(56,189,248,.1),rgba(205,232,246,.9))'},
  lightRose:{bg:'#fdf2f8',bgBlob1:'rgba(236,72,153,.07)',bgBlob2:'rgba(251,207,232,.05)',accent:'#ec4899',accentLight:'#f472b6',pink:'#fbcfe8',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#831843',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(236,72,153,.14)',scrollbar:'rgba(236,72,153,.32)',thumbBg:'#f8d5e5',thumbPhBg:'linear-gradient(135deg,rgba(236,72,153,.1),rgba(248,213,229,.9))'},
  lightEmerald:{bg:'#ecfdf5',bgBlob1:'rgba(16,185,129,.07)',bgBlob2:'rgba(110,231,183,.05)',accent:'#10b981',accentLight:'#6ee7b7',pink:'#a7f3d0',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#064e3b',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(16,185,129,.14)',scrollbar:'rgba(16,185,129,.32)',thumbBg:'#d1fae5',thumbPhBg:'linear-gradient(135deg,rgba(16,185,129,.1),rgba(209,250,229,.9))'},
  lightAmber:{bg:'#fffbeb',bgBlob1:'rgba(251,191,36,.07)',bgBlob2:'rgba(245,158,11,.05)',accent:'#fbbf24',accentLight:'#fcd34d',pink:'#f59e0b',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#1e1b4b',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(251,191,36,.14)',scrollbar:'rgba(251,191,36,.32)',thumbBg:'#fef3c7',thumbPhBg:'linear-gradient(135deg,rgba(251,191,36,.1),rgba(254,243,199,.9))'},
  lightSlate:{bg:'#f8f9fa',bgBlob1:'rgba(73,80,87,.06)',bgBlob2:'rgba(173,181,189,.04)',accent:'#495057',accentLight:'#6c757d',pink:'#adb5bd',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#212529',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(73,80,87,.12)',scrollbar:'rgba(73,80,87,.32)',thumbBg:'#e9ecef',thumbPhBg:'linear-gradient(135deg,rgba(73,80,87,.09),rgba(233,236,239,.9))'},
  lightGalaxy:{bg:'#f3e8ff',bgBlob1:'rgba(147,51,234,.07)',bgBlob2:'rgba(192,132,252,.05)',accent:'#9333ea',accentLight:'#c084fc',pink:'#d8b4fe',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#3b0764',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(147,51,234,.14)',scrollbar:'rgba(147,51,234,.32)',thumbBg:'#e5d0f7',thumbPhBg:'linear-gradient(135deg,rgba(147,51,234,.1),rgba(229,208,247,.9))'},
  pureWhite:{bg:'#ffffff',bgBlob1:'rgba(0,0,0,.02)',bgBlob2:'rgba(0,0,0,.015)',accent:'#333333',accentLight:'#555555',pink:'#666666',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#1a1a1a',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(0,0,0,.06)',scrollbar:'rgba(0,0,0,.15)',thumbBg:'#f5f5f5',thumbPhBg:'linear-gradient(135deg,rgba(0,0,0,.03),rgba(245,245,245,.9))'},
  whiteBlack:{bg:'#ffffff',bgBlob1:'rgba(0,0,0,.02)',bgBlob2:'rgba(0,0,0,.015)',accent:'#111111',accentLight:'#333333',pink:'#444444',border:'rgba(0,0,0,.1)',borderStrong:'rgba(0,0,0,.15)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#111111',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(0,0,0,.06)',scrollbar:'rgba(0,0,0,.2)',thumbBg:'#f5f5f5',thumbPhBg:'linear-gradient(135deg,rgba(0,0,0,.04),rgba(245,245,245,.9))'},
  whiteRainbow:{bg:'#ffffff',bgBlob1:'rgba(139,92,246,.03)',bgBlob2:'rgba(236,72,153,.02)',accent:'#8b5cf6',accentLight:'#a78bfa',pink:'#ec4899',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#1a1a1a',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(139,92,246,.08)',scrollbar:'rgba(139,92,246,.2)',thumbBg:'#f8f8f8',thumbPhBg:'linear-gradient(135deg,rgba(139,92,246,.04),rgba(248,248,248,.9))'},
  pureBlack:{bg:'#000000',bgBlob1:'rgba(255,255,255,.015)',bgBlob2:'rgba(255,255,255,.01)',accent:'#ffffff',accentLight:'#e0e0e0',pink:'#cccccc',border:'rgba(255,255,255,.1)',borderStrong:'rgba(255,255,255,.15)',hoverBg:'rgba(255,255,255,.04)',inputBg:'rgba(255,255,255,.06)',text:'#f5f5f5',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(255,255,255,.08)',scrollbar:'rgba(255,255,255,.15)',thumbBg:'#0a0a0a',thumbPhBg:'linear-gradient(135deg,rgba(255,255,255,.04),rgba(10,10,10,.9))'},
  blackRainbow:{bg:'#000000',bgBlob1:'rgba(167,139,250,.04)',bgBlob2:'rgba(244,114,182,.03)',accent:'#a78bfa',accentLight:'#c4b5fd',pink:'#f472b6',border:'rgba(255,255,255,.06)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.04)',inputBg:'rgba(255,255,255,.06)',text:'#f0f0f0',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(167,139,250,.12)',scrollbar:'rgba(167,139,250,.2)',thumbBg:'#0a0a0a',thumbPhBg:'linear-gradient(135deg,rgba(167,139,250,.06),rgba(10,10,10,.9))'},
  nord:{bg:'#2e3440',bgBlob1:'rgba(136,192,208,.12)',bgBlob2:'rgba(180,142,173,.07)',accent:'#88c0d0',accentLight:'#8fbcbb',pink:'#b48ead',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eceff4',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(136,192,208,.18)',scrollbar:'rgba(136,192,208,.3)',thumbBg:'#3b4252',thumbPhBg:'linear-gradient(135deg,rgba(136,192,208,.08),rgba(59,66,82,.8))'},
  catppuccin:{bg:'#1e1e2e',bgBlob1:'rgba(203,166,247,.12)',bgBlob2:'rgba(245,194,231,.07)',accent:'#cba6f7',accentLight:'#b4befe',pink:'#f5c2e7',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#cdd6f4',textSoft:'rgba(205,214,244,.8)',textDim:'rgba(205,214,244,.3)',textFaint:'rgba(205,214,244,.15)',textFainter:'rgba(205,214,244,.1)',accentGlow:'rgba(203,166,247,.18)',scrollbar:'rgba(203,166,247,.3)',thumbBg:'#181825',thumbPhBg:'linear-gradient(135deg,rgba(203,166,247,.08),rgba(24,24,37,.8))'},
  sunset:{bg:'#1c1310',bgBlob1:'rgba(251,146,60,.12)',bgBlob2:'rgba(244,63,94,.07)',accent:'#fb923c',accentLight:'#fdba74',pink:'#f43f5e',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#ffe8d6',textSoft:'rgba(255,232,214,.8)',textDim:'rgba(255,232,214,.3)',textFaint:'rgba(255,232,214,.15)',textFainter:'rgba(255,232,214,.1)',accentGlow:'rgba(251,146,60,.18)',scrollbar:'rgba(251,146,60,.3)',thumbBg:'#2d1d16',thumbPhBg:'linear-gradient(135deg,rgba(251,146,60,.08),rgba(45,29,22,.8))'},
  peach:{bg:'#fff3ec',bgBlob1:'rgba(255,138,101,.03)',bgBlob2:'rgba(251,113,133,.02)',accent:'#ff8a65',accentLight:'#ffab91',pink:'#fb7185',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#7c2d12',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(255,138,101,.08)',scrollbar:'rgba(255,138,101,.2)',thumbBg:'#fffdfb',thumbPhBg:'linear-gradient(135deg,rgba(255,138,101,.04),rgba(255,253,251,.9))'},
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
