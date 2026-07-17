document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('popupList');
  const activeDot = document.getElementById('activeDot');
  const activeName = document.getElementById('activeName');

  function msg(d) { return new Promise(r => chrome.runtime.sendMessage(d, r)); }

  const typeIcons = { fixed: '🔒', pac: '📜', switch: '🔀', direct: '🌐', system: '⚙️' };
  const typeLabels = { fixed: 'HTTP/SOCKS', pac: 'PAC', switch: '自动切换', direct: '直连', system: '系统' };

  async function loadProfiles() {
    const res = await msg({ action: 'getProxyProfiles' });
    const profiles = res?.profiles || [];
    const activeId = res?.active || 'direct';
    const activeProfile = profiles.find(p => p.id === activeId);

    const activeColor = activeProfile ? activeProfile.color : '#64748b';
    activeDot.style.background = activeColor;
    activeDot.style.boxShadow = `0 0 10px ${activeColor}80`;
    activeName.textContent = activeProfile ? activeProfile.name : (activeId === 'system' ? '系统代理' : '直连 (无代理)');

    list.innerHTML = '';

    addItem({ id: 'direct', name: '直连', sub: '不使用代理', icon: '🌐', color: '#64748b' }, activeId);
    addItem({ id: 'system', name: '系统代理', sub: '跟随系统设置', icon: '⚙️', color: '#94a3b8' }, activeId);

    if (profiles.length) {
      const sep = document.createElement('div');
      sep.className = 'popup-separator';
      list.appendChild(sep);

      profiles.forEach(p => {
        let sub = '';
        if (p.type === 'fixed') sub = `${(p.scheme || 'http').toUpperCase()} ${p.host}:${p.port}`;
        else if (p.type === 'pac') sub = p.pacUrl || 'PAC Script';
        else if (p.type === 'switch') sub = `${(p.rules || []).length} 条规则`;
        addItem({
          id: p.id, name: p.name, sub,
          icon: typeIcons[p.type] || '🌐',
          color: p.color,
          badge: typeLabels[p.type]
        }, activeId);
      });
    }
  }

  function addItem(data, activeId) {
    const isActive = data.id === activeId;
    const item = document.createElement('div');
    item.className = 'popup-item' + (isActive ? ' active' : '');
    item.innerHTML = `
      <div class="popup-item-icon" style="${data.color ? 'background:' + data.color + '18' : ''}">${data.icon}</div>
      <div class="popup-item-body">
        <div class="popup-item-name">${escHtml(data.name)}</div>
        ${data.sub ? `<div class="popup-item-sub">${escHtml(data.sub)}</div>` : ''}
      </div>
      ${data.badge ? `<span class="popup-item-badge">${data.badge}</span>` : ''}
      ${isActive ? '<span class="popup-item-check">✓</span>' : ''}
    `;
    item.onclick = async () => {
      if (data.id === 'direct') {
        await msg({ action: 'clearProxy' });
      } else {
        await msg({ action: 'setActiveProxy', profileId: data.id });
      }
      loadProfiles();
    };
    list.appendChild(item);
  }

  function escHtml(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  document.getElementById('openTabFlow').onclick = () => {
    chrome.tabs.create({ url: 'newtab.html' });
    window.close();
  };
  document.getElementById('openProxySettings').onclick = () => {
    chrome.tabs.create({ url: 'newtab.html#proxy' });
    window.close();
  };

  loadProfiles();
});
