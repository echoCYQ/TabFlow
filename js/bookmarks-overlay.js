window.__tabflowBookmarks = function(data) {
  if (document.getElementById('tabflow-bm-root')) {
    document.getElementById('tabflow-bm-root').remove();
    return;
  }
  const settings = data?.settings || {};
  const zh = (settings.lang || 'zh') === 'zh';
  const tree = data?.tree || [];

  function collectBookmarks(nodes, result) {
    (nodes || []).forEach(n => {
      if (n.url) result.push({ id: n.id, title: n.title || n.url, url: n.url, parentId: n.parentId });
      if (n.children) collectBookmarks(n.children, result);
    });
    return result;
  }

  const allBookmarks = collectBookmarks(tree[0]?.children || [], []);
  let currentFolder = null;
  let filtered = [...allBookmarks];
  let selIdx = 0;

  const root = document.createElement('div');
  root.id = 'tabflow-bm-root';
  root.innerHTML = `
    <div class="tf-panel tf-bm-panel">
      <div class="tf-header">
        <div class="tf-title">🔖 ${zh?'收藏夹':'Bookmarks'}</div>
        <input class="tf-search" type="text" id="tfBmSearch" placeholder="${zh?'搜索书签…':'Search bookmarks…'}" autofocus />
        <div class="tf-hint"><b>${zh?'↑↓':'Arrow'}</b> ${zh?'导航':'navigate'} &nbsp; <b>Enter</b> ${zh?'打开':'open'} &nbsp; <b>Esc</b> ${zh?'关闭':'close'}</div>
      </div>
      <div class="tf-bm-count" id="tfBmCount">${allBookmarks.length} ${zh?'个书签':'bookmarks'}</div>
      <div class="tf-bm-list" id="tfBmList"></div>
    </div>`;
  document.body.appendChild(root);

  const listEl = root.querySelector('#tfBmList');
  const searchInput = root.querySelector('#tfBmSearch');
  const countEl = root.querySelector('#tfBmCount');

  function render() {
    if (!filtered.length) {
      listEl.innerHTML = `<div class="tf-col-empty">${zh?'没有找到书签':'No bookmarks found'}</div>`;
      countEl.textContent = '0 ' + (zh?'个书签':'bookmarks');
      return;
    }
    countEl.textContent = filtered.length + ' ' + (zh?'个书签':'bookmarks');
    listEl.innerHTML = filtered.map((bm, i) => `
      <div class="tf-bm-item${i===selIdx?' active':''}" data-idx="${i}" data-url="${bm.url.replace(/"/g,'&quot;')}">
        <img class="tf-bm-fav" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(bm.url)}&sz=32" onerror="this.style.display='none'" />
        <div class="tf-bm-info">
          <span class="tf-bm-title">${(bm.title||'').replace(/</g,'&lt;')}</span>
          <span class="tf-bm-url">${(bm.url||'').replace(/</g,'&lt;')}</span>
        </div>
      </div>`).join('');
    listEl.querySelectorAll('.tf-bm-item').forEach(item => {
      item.addEventListener('click', () => {
        const url = item.dataset.url;
        if (url) { chrome.tabs.create({ url }); closeOverlay(); }
      });
    });
    const active = listEl.querySelector('.active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function closeOverlay() {
    root.classList.add('closing');
    setTimeout(() => root.remove(), 200);
  }

  root.addEventListener('click', e => { if (e.target === root) closeOverlay(); });
  document.addEventListener('keydown', function onKey(e) {
    if (!document.getElementById('tabflow-bm-root')) { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Escape') { closeOverlay(); e.preventDefault(); return; }
    if (e.key === 'ArrowDown') { selIdx = Math.min(filtered.length-1, selIdx+1); render(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { selIdx = Math.max(0, selIdx-1); render(); e.preventDefault(); }
    if (e.key === 'Enter') {
      const bm = filtered[selIdx];
      if (bm && bm.url) { chrome.tabs.create({ url: bm.url }); closeOverlay(); }
      e.preventDefault();
    }
  });

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    filtered = q ? allBookmarks.filter(bm => (bm.title||'').toLowerCase().includes(q) || (bm.url||'').toLowerCase().includes(q)) : [...allBookmarks];
    selIdx = 0;
    render();
  });

  render();
  searchInput.focus();
};
