// Mirrors the Morandi palette defined in css/newtab.css theme blocks.
// Duplicated in js/switcher-overlay.js and js/newtab.js (independent standalone scripts).
const SWITCHER_THEME_COLORS = {
  violet:{bg:'#16141e',bgBlob1:'rgba(149,130,168,.1)',bgBlob2:'rgba(196,160,170,.06)',accent:'#9582a8',accentLight:'#b3a4c2',pink:'#c4a0aa',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(149,130,168,.15)',scrollbar:'rgba(149,130,168,.25)',thumbBg:'#1c1a26',thumbPhBg:'linear-gradient(135deg,rgba(149,130,168,.06),rgba(30,26,40,.8))'},
  ocean:{bg:'#10181c',bgBlob1:'rgba(126,168,168,.1)',bgBlob2:'rgba(143,176,189,.06)',accent:'#7ea8a8',accentLight:'#9bbcbc',pink:'#8fb0bd',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(126,168,168,.15)',scrollbar:'rgba(126,168,168,.25)',thumbBg:'#141f24',thumbPhBg:'linear-gradient(135deg,rgba(126,168,168,.06),rgba(22,32,36,.8))'},
  rose:{bg:'#1a1214',bgBlob1:'rgba(176,138,142,.1)',bgBlob2:'rgba(201,163,171,.06)',accent:'#b08a8e',accentLight:'#c6a4a7',pink:'#caa0ab',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(176,138,142,.15)',scrollbar:'rgba(176,138,142,.25)',thumbBg:'#201619',thumbPhBg:'linear-gradient(135deg,rgba(176,138,142,.06),rgba(32,26,30,.8))'},
  emerald:{bg:'#0f1712',bgBlob1:'rgba(126,168,150,.1)',bgBlob2:'rgba(155,192,174,.06)',accent:'#7ea896',accentLight:'#9bbcae',pink:'#9bc0ad',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(126,168,150,.15)',scrollbar:'rgba(126,168,150,.25)',thumbBg:'#131e17',thumbPhBg:'linear-gradient(135deg,rgba(126,168,150,.06),rgba(19,30,23,.8))'},
  galaxy:{bg:'#14101c',bgBlob1:'rgba(168,154,188,.12)',bgBlob2:'rgba(201,163,180,.08)',accent:'#a89abc',accentLight:'#c0b4d0',pink:'#c9a3b4',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(168,154,188,.18)',scrollbar:'rgba(168,154,188,.3)',thumbBg:'#1a1524',thumbPhBg:'linear-gradient(135deg,rgba(168,154,188,.08),rgba(26,21,36,.8))'},
  aurora:{bg:'#101018',bgBlob1:'rgba(143,146,192,.1)',bgBlob2:'rgba(201,163,180,.06)',accent:'#8f92c0',accentLight:'#adb0d4',pink:'#c9a3b4',border:'rgba(255,255,255,.05)',borderStrong:'rgba(255,255,255,.1)',hoverBg:'rgba(255,255,255,.015)',inputBg:'rgba(255,255,255,.05)',text:'#eee',textSoft:'rgba(255,255,255,.8)',textDim:'rgba(255,255,255,.3)',textFaint:'rgba(255,255,255,.15)',textFainter:'rgba(255,255,255,.1)',accentGlow:'rgba(143,146,192,.16)',scrollbar:'rgba(143,146,192,.3)',thumbBg:'#16151f',thumbPhBg:'linear-gradient(135deg,rgba(143,146,192,.08),rgba(22,21,31,.8))'},
  lightViolet:{bg:'#f2eff5',bgBlob1:'rgba(149,130,168,.06)',bgBlob2:'rgba(196,160,170,.04)',accent:'#9582a8',accentLight:'#b3a4c2',pink:'#c4a0aa',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2e2938',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(149,130,168,.12)',scrollbar:'rgba(149,130,168,.3)',thumbBg:'#e9e5ee',thumbPhBg:'linear-gradient(135deg,rgba(149,130,168,.08),rgba(233,229,238,.9))'},
  lightBlue:{bg:'#eef3f3',bgBlob1:'rgba(126,168,168,.06)',bgBlob2:'rgba(143,176,189,.04)',accent:'#7ea8a8',accentLight:'#9bbcbc',pink:'#8fb0bd',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#20302f',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(126,168,168,.12)',scrollbar:'rgba(126,168,168,.3)',thumbBg:'#e4ecec',thumbPhBg:'linear-gradient(135deg,rgba(126,168,168,.08),rgba(228,236,236,.9))'},
  lightRose:{bg:'#f5eeef',bgBlob1:'rgba(176,138,142,.06)',bgBlob2:'rgba(201,163,171,.04)',accent:'#b08a8e',accentLight:'#c6a4a7',pink:'#caa0ab',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#332327',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(176,138,142,.12)',scrollbar:'rgba(176,138,142,.3)',thumbBg:'#ede4e6',thumbPhBg:'linear-gradient(135deg,rgba(176,138,142,.08),rgba(237,228,230,.9))'},
  lightEmerald:{bg:'#eef3ef',bgBlob1:'rgba(126,168,150,.06)',bgBlob2:'rgba(155,192,174,.04)',accent:'#7ea896',accentLight:'#9bbcae',pink:'#9bc0ad',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#20302a',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(126,168,150,.12)',scrollbar:'rgba(126,168,150,.3)',thumbBg:'#e4ece6',thumbPhBg:'linear-gradient(135deg,rgba(126,168,150,.08),rgba(228,236,230,.9))'},
  lightAmber:{bg:'#f5f1ea',bgBlob1:'rgba(176,154,126,.06)',bgBlob2:'rgba(201,184,154,.04)',accent:'#b09a7e',accentLight:'#c6b49a',pink:'#c9b58f',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#332a1e',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(176,154,126,.12)',scrollbar:'rgba(176,154,126,.3)',thumbBg:'#ede7dc',thumbPhBg:'linear-gradient(135deg,rgba(176,154,126,.08),rgba(237,231,220,.9))'},
  lightSlate:{bg:'#f1efed',bgBlob1:'rgba(140,130,120,.05)',bgBlob2:'rgba(168,158,148,.03)',accent:'#8c8278',accentLight:'#a89e94',pink:'#a89e94',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2d2a27',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(140,130,120,.1)',scrollbar:'rgba(140,130,120,.3)',thumbBg:'#e9e6e3',thumbPhBg:'linear-gradient(135deg,rgba(140,130,120,.07),rgba(233,230,227,.9))'},
  lightGalaxy:{bg:'#f4f1f7',bgBlob1:'rgba(168,154,188,.06)',bgBlob2:'rgba(201,163,180,.04)',accent:'#a89abc',accentLight:'#c0b4d0',pink:'#c9a3b4',border:'rgba(0,0,0,.06)',borderStrong:'rgba(0,0,0,.1)',hoverBg:'rgba(0,0,0,.03)',inputBg:'rgba(0,0,0,.04)',text:'#2e2938',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.42)',textFaint:'rgba(0,0,0,.25)',textFainter:'rgba(0,0,0,.15)',accentGlow:'rgba(168,154,188,.12)',scrollbar:'rgba(168,154,188,.3)',thumbBg:'#ebe7f0',thumbPhBg:'linear-gradient(135deg,rgba(168,154,188,.08),rgba(235,231,240,.9))'},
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
