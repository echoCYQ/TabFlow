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

  // Auto-match: detect current tab domain, check if it matches auto rules, if not add it
  document.getElementById('autoAddRule').onclick = async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs[0] || !tabs[0].url) return;
    let host = '';
    try { host = new URL(tabs[0].url).hostname; } catch(e) { return; }
    if (!host) return;

    const res = await msg({ action: 'getProxyProfiles' });
    const profiles = res?.profiles || [];
    const activeId = res?.active || 'direct';
    const activeProfile = profiles.find(p => p.id === activeId);

    if (!activeProfile || activeProfile.type !== 'switch') {
      // Not in auto mode — find the first switch profile or show message
      const switchProfile = profiles.find(p => p.type === 'switch');
      if (!switchProfile) {
        showToast('请先创建并切换到 auto(自动切换) 模式');
        return;
      }
      // Switch to the switch profile first
      await msg({ action: 'setActiveProxy', profileId: switchProfile.id });
      // Re-fetch
      const res2 = await msg({ action: 'getProxyProfiles' });
      const profiles2 = res2?.profiles || [];
      const swProfile = profiles2.find(p => p.id === switchProfile.id);
      await addAutoRule(swProfile, profiles2, host);
    } else {
      await addAutoRule(activeProfile, profiles, host);
    }
  };

  async function addAutoRule(switchProfile, allProfiles, host) {
    if (!switchProfile || switchProfile.type !== 'switch') {
      showToast('当前不是 auto 模式');
      return;
    }

    // Extract domain (last 2-3 parts of hostname for wildcard)
    const parts = host.split('.');
    let wildcard = '*.' + parts.slice(-2).join('.');
    // Handle .com.cn etc
    if (parts.length >= 3 && (parts[parts.length-2] === 'com' || parts[parts.length-2] === 'cn' || parts[parts.length-2] === 'org' || parts[parts.length-2] === 'net')) {
      wildcard = '*.' + parts.slice(-3).join('.');
    }

    // Check if any existing rule matches this host
    const rules = switchProfile.rules || [];
    const matched = rules.some(r => {
      const cond = r.condition || '';
      const domain = cond.replace(/^\*\./, '.');
      return host.endsWith(domain) || host.indexOf(cond.replace(/^\*/, '').replace(/\*$/, '')) >= 0;
    });

    if (matched) {
      showToast(`✓ ${host} 已匹配现有规则`);
      loadProfiles();
      return;
    }

    // Find the non-direct profile to route to (prefer the first fixed profile)
    const fixedProfile = allProfiles.find(p => p.type === 'fixed');
    const targetProfile = fixedProfile ? fixedProfile.name : 'direct';

    // Add the rule at the top
    switchProfile.rules = switchProfile.rules || [];
    switchProfile.rules.unshift({ condition: wildcard, profileName: targetProfile });

    // Save
    await msg({ action: 'saveProxyProfiles', profiles: allProfiles });

    // Re-apply the switch profile to regenerate PAC
    await msg({ action: 'setActiveProxy', profileId: switchProfile.id });

    showToast(`✓ 已添加规则 ${wildcard} → ${targetProfile}`);
    loadProfiles();
  }

  function showToast(msg) {
    const existing = document.querySelector('.popup-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'popup-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 250); }, 2500);
  }

  loadProfiles();
});
