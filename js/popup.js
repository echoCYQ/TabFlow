document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('popupList');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');

  function msg(d) { return new Promise(r => chrome.runtime.sendMessage(d, r)); }

  async function loadProfiles() {
    const res = await msg({ action: 'getProxyProfiles' });
    const profiles = res?.profiles || [];
    const activeId = res?.active || 'direct';
    const activeProfile = profiles.find(p => p.id === activeId);

    statusDot.style.background = activeProfile ? activeProfile.color : '#64748b';
    statusText.textContent = activeProfile ? activeProfile.name : '直连 (无代理)';

    const typeLabels = { fixed: 'HTTP/SOCKS', pac: 'PAC', switch: '规则', direct: '直连', system: '系统' };

    list.innerHTML = '';

    const directItem = document.createElement('div');
    directItem.className = 'popup-item' + (activeId === 'direct' ? ' active' : '');
    directItem.innerHTML = `
      <span class="popup-item-dot" style="background:#64748b"></span>
      <span class="popup-item-name">直连 (无代理)</span>
      ${activeId === 'direct' ? '<span class="popup-item-check">✓</span>' : ''}
    `;
    directItem.onclick = async () => {
      await msg({ action: 'clearProxy' });
      loadProfiles();
    };
    list.appendChild(directItem);

    const systemItem = document.createElement('div');
    systemItem.className = 'popup-item' + (activeId === 'system' ? ' active' : '');
    systemItem.innerHTML = `
      <span class="popup-item-dot" style="background:#94a3b8"></span>
      <span class="popup-item-name">系统代理</span>
      ${activeId === 'system' ? '<span class="popup-item-check">✓</span>' : ''}
    `;
    systemItem.onclick = async () => {
      await msg({ action: 'setActiveProxy', profileId: 'system' });
      loadProfiles();
    };
    list.appendChild(systemItem);

    if (profiles.length) {
      const sep = document.createElement('div');
      sep.className = 'popup-separator';
      list.appendChild(sep);

      profiles.forEach(p => {
        const item = document.createElement('div');
        const isActive = p.id === activeId;
        item.className = 'popup-item' + (isActive ? ' active' : '');
        let detail = '';
        if (p.type === 'fixed') detail = `${p.host}:${p.port}`;
        else if (p.type === 'pac') detail = 'PAC';
        else if (p.type === 'switch') detail = `${(p.rules || []).length}条规则`;
        item.innerHTML = `
          <span class="popup-item-dot" style="background:${p.color}"></span>
          <span class="popup-item-name">${escHtml(p.name)}</span>
          <span class="popup-item-detail">${escHtml(detail)}</span>
          ${isActive ? '<span class="popup-item-check">✓</span>' : ''}
        `;
        item.onclick = async () => {
          await msg({ action: 'setActiveProxy', profileId: p.id });
          loadProfiles();
        };
        list.appendChild(item);
      });
    }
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
