(() => {
  if (document.getElementById('tabflow-switcher-root')) return;

  let flatTabs = [], selectedIndex = 0, altWasDown = true;

  window.addEventListener('tabflow-open', () => {
    const data = window.__tabflowData;
    if (!data) return;
    buildOverlay(data.windows, data.settings);
  });

  function buildOverlay(windows, settings) {
    if (document.getElementById('tabflow-switcher-root')) return;

    const altRelease = settings.altReleaseClose !== false;
    const root = document.createElement('div');
    root.id = 'tabflow-switcher-root';

    root.innerHTML = `
      <div class="tf-panel">
        <div class="tf-header">
          <div class="tf-title">快速切换</div>
          <input class="tf-search" type="text" placeholder="搜索..." autofocus/>
          <div class="tf-hint"><b>Alt</b> 松开关闭 &nbsp; <b>↑↓</b> 导航 &nbsp; <b>Enter</b> 切换</div>
        </div>
        <div class="tf-body"></div>
      </div>`;

    document.body.appendChild(root);

    const body = root.querySelector('.tf-body');
    const search = root.querySelector('.tf-search');

    root.addEventListener('click', e => { if (e.target === root) close(); });

    function render() {
      const q = search.value.toLowerCase();
      body.innerHTML = '';
      flatTabs = [];
      let idx = 0;

      windows.forEach((win, wIdx) => {
        let tabs = win.tabs || [];
        if (q) tabs = tabs.filter(t => (t.title||'').toLowerCase().includes(q) || (t.url||'').toLowerCase().includes(q));
        if (!tabs.length) return;

        const label = document.createElement('div');
        label.className = 'tf-win-label';
        label.textContent = `窗口 ${wIdx+1}${win.focused?' (当前)':''} — ${tabs.length} 个标签`;
        body.appendChild(label);

        const grid = document.createElement('div');
        grid.className = 'tf-grid';

        tabs.forEach(tab => {
          const i = idx++;
          flatTabs.push(tab);

          const card = document.createElement('div');
          card.className = 'tf-card';
          if (tab.active) card.classList.add('is-active');
          if (i === selectedIndex) card.classList.add('selected');
          card.style.animationDelay = `${i * 0.03}s`;
          card.dataset.idx = i;

          const fav = getFav(tab);
          card.innerHTML = `
            <div class="tf-thumb">
              ${tab.thumb ? `<img src="${tab.thumb}"/>` : `<div class="tf-thumb-ph"><img class="tf-ph-icon" src="${fav}" onerror="this.replaceWith(document.createTextNode('🌐'))"/></div>`}
              <span class="tf-card-active">当前</span>
              <button class="tf-card-close">&times;</button>
            </div>
            <div class="tf-card-footer">
              <img class="tf-card-icon" src="${fav}" onerror="this.style.display='none'"/>
              <span class="tf-card-title">${esc(tab.title||'新标签页')}</span>
              ${i<9?`<span class="tf-card-idx">${i+1}</span>`:''}
            </div>`;

          card.draggable = true;
          card.addEventListener('dragstart', e => {
            e.dataTransfer.setData('text/plain', JSON.stringify({tabId:tab.id,windowId:win.id}));
            card.classList.add('dragging');
          });
          card.addEventListener('dragend', () => card.classList.remove('dragging'));
          card.addEventListener('dragover', e => { e.preventDefault(); card.classList.add('drag-over'); });
          card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
          card.addEventListener('drop', e => {
            e.preventDefault(); card.classList.remove('drag-over');
            try {
              const d = JSON.parse(e.dataTransfer.getData('text/plain'));
              if (d.tabId !== tab.id) {
                chrome.runtime.sendMessage({action:'moveTab',tabId:d.tabId,windowId:win.id,index:tab.index});
                setTimeout(close, 200);
              }
            } catch(err){}
          });

          card.addEventListener('click', e => {
            if (e.target.closest('.tf-card-close')) {
              e.stopPropagation();
              chrome.runtime.sendMessage({action:'closeTab',tabId:tab.id});
              card.style.transform='scale(.85)'; card.style.opacity='0';
              setTimeout(()=>card.remove(), 180);
              return;
            }
            chrome.runtime.sendMessage({action:'switchToTab',tabId:tab.id,windowId:tab.windowId||win.id});
            close();
          });

          grid.appendChild(card);
        });
        body.appendChild(grid);
      });

      if (!flatTabs.length) body.innerHTML = '<div class="tf-empty">没有匹配的标签页</div>';
    }

    function updateSelection() {
      root.querySelectorAll('.tf-card').forEach(el => {
        const i = +el.dataset.idx;
        el.classList.toggle('selected', i === selectedIndex);
        if (i === selectedIndex) el.scrollIntoView({block:'nearest',behavior:'smooth'});
      });
    }

    function close() {
      root.classList.add('closing');
      chrome.runtime.sendMessage({action:'closeSwitcher'});
      setTimeout(() => root.remove(), 220);
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'ArrowDown'||e.key === 'ArrowRight'||(e.key==='Tab'&&!e.shiftKey)) {
        e.preventDefault(); e.stopPropagation();
        if(flatTabs.length){selectedIndex=(selectedIndex+1)%flatTabs.length;updateSelection()}
        return;
      }
      if (e.key === 'ArrowUp'||e.key === 'ArrowLeft'||(e.key==='Tab'&&e.shiftKey)) {
        e.preventDefault(); e.stopPropagation();
        if(flatTabs.length){selectedIndex=(selectedIndex-1+flatTabs.length)%flatTabs.length;updateSelection()}
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation();
        const t=flatTabs[selectedIndex];
        if(t){chrome.runtime.sendMessage({action:'switchToTab',tabId:t.id,windowId:t.windowId});close()}
        return;
      }
      if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key>='1'&&e.key<='9'&&document.activeElement!==search){
        const t=flatTabs[+e.key-1];
        if(t){chrome.runtime.sendMessage({action:'switchToTab',tabId:t.id,windowId:t.windowId});close()}
      }
    }

    function onKeyUp(e) {
      if (e.key === 'Alt' && altWasDown && altRelease) close();
    }

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    search.addEventListener('focus', () => { altWasDown = false; });
    search.addEventListener('blur', () => { altWasDown = true; });
    search.addEventListener('input', () => { selectedIndex = 0; render(); });

    render();
    setTimeout(() => search.focus(), 50);
  }

  function getFav(tab) {
    if (tab.favIconUrl && tab.favIconUrl.startsWith('http')) return tab.favIconUrl;
    try { return `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=32`; } catch(e){}
    return '';
  }

  function esc(s) { const d = document.createElement('div'); d.textContent = s||''; return d.innerHTML; }
})();
