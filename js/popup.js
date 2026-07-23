document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('popupList');
  const activeDot = document.getElementById('activeDot');
  const activeName = document.getElementById('activeName');
  const currentSite = document.getElementById('currentSite');
  const currentDomain = document.getElementById('currentDomain');
  const siteMatch = document.getElementById('siteMatch');
  const confirmOverlay = document.getElementById('confirmOverlay');
  const confirmBody = document.getElementById('confirmBody');

  function msg(d) { return new Promise(r => chrome.runtime.sendMessage(d, r)); }

  const typeIcons = { fixed: '🔒', pac: '📜', switch: '🔀', direct: '🌐', system: '⚙️' };
  const typeLabels = { fixed: 'HTTP/SOCKS', pac: 'PAC', switch: '自动切换', direct: '直连', system: '系统' };

  // Auto-detect current tab and show domain info
  async function detectCurrentSite() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs[0] || !tabs[0].url) { currentSite.style.display = 'none'; return; }
    let host = '';
    try { host = new URL(tabs[0].url).hostname; } catch(e) { currentSite.style.display = 'none'; return; }
    if (!host) { currentSite.style.display = 'none'; return; }

    const res = await msg({ action: 'getProxyProfiles' });
    const profiles = res?.profiles || [];
    const activeId = res?.active || 'direct';
    const activeProfile = profiles.find(p => p.id === activeId);

    currentDomain.textContent = host;
    currentSite.style.display = 'block';

    // Check match
    let matched = false;
    let matchedRule = null;
    if (activeProfile && activeProfile.type === 'switch') {
      const rules = activeProfile.rules || [];
      for (const r of rules) {
        const cond = r.condition || '';
        const domain = cond.replace(/^\*\./, '.');
        if (host.endsWith(domain) || host.indexOf(cond.replace(/^\*/, '').replace(/\*$/, '')) >= 0) {
          matched = true;
          matchedRule = r;
          break;
        }
      }
    }

    if (matched) {
      siteMatch.className = 'popup-site-match matched';
      siteMatch.innerHTML = `✓ 已匹配规则 <span style="font-family:monospace;color:#a78bfa">${matchedRule.condition}</span> → ${matchedRule.profileName}`;
    } else if (activeProfile && activeProfile.type === 'switch') {
      const wildcard = generateWildcard(host);
      const fixedProfile = profiles.find(p => p.type === 'fixed');
      const targetName = fixedProfile ? fixedProfile.name : '直连';
      siteMatch.className = 'popup-site-match not-matched';
      siteMatch.innerHTML = `⚠ 未匹配 — 点击「自动匹配」添加 <span style="font-family:monospace;color:#10b981">${wildcard}</span> → ${targetName}`;
    } else {
      siteMatch.className = 'popup-site-match not-matched';
      siteMatch.innerHTML = `⚠ 当前非 auto 模式，点击「自动匹配」可切换并添加规则`;
    }

    // Store for confirm dialog
    currentSite._host = host;
    currentSite._profiles = profiles;
    currentSite._activeId = activeId;
    currentSite._activeProfile = activeProfile;
  }

  function generateWildcard(host) {
    const parts = host.split('.');
    let wildcard = '*.' + parts.slice(-2).join('.');
    if (parts.length >= 3 && (parts[parts.length-2] === 'com' || parts[parts.length-2] === 'cn' || parts[parts.length-2] === 'org' || parts[parts.length-2] === 'net')) {
      wildcard = '*.' + parts.slice(-3).join('.');
    }
    return wildcard;
  }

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

    detectCurrentSite();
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

  // Auto-match: detect domain → show confirmation dialog → user confirms → add rule
  document.getElementById('autoAddRule').onclick = async () => {
    const host = currentSite._host;
    if (!host) {
      showToast('无法获取当前页面域名');
      return;
    }

    const profiles = currentSite._profiles || [];
    const activeId = currentSite._activeId;
    const activeProfile = currentSite._activeProfile;
    const wildcard = generateWildcard(host);

    // Determine target switch profile
    let switchProfile = (activeProfile && activeProfile.type === 'switch') ? activeProfile : profiles.find(p => p.type === 'switch');
    if (!switchProfile) {
      showToast('请先创建一个 auto(自动切换) 代理配置');
      return;
    }

    // Check if already matched
    const rules = switchProfile.rules || [];
    const matched = rules.some(r => {
      const cond = r.condition || '';
      const domain = cond.replace(/^\*\./, '.');
      return host.endsWith(domain) || host.indexOf(cond.replace(/^\*/, '').replace(/\*$/, '')) >= 0;
    });
    if (matched) {
      showToast(`✓ ${host} 已匹配现有规则，无需添加`);
      return;
    }

    // Determine target proxy
    const fixedProfile = profiles.find(p => p.type === 'fixed');
    const targetName = fixedProfile ? fixedProfile.name : '直连';
    const needSwitch = activeProfile !== switchProfile;

    // Show confirmation dialog
    confirmBody.innerHTML = `
      <div>检测到当前页面域名：</div>
      <div class="cf-domain" style="margin:6px 0 12px">${escHtml(host)}</div>
      <div>将添加规则：</div>
      <div style="margin:6px 0"><span class="cf-wildcard">${wildcard}</span> → <span class="cf-proxy">${escHtml(targetName)}</span></div>
      ${needSwitch ? `<div style="margin-top:8px;color:#f59e0b">⚠ 将自动切换到「${escHtml(switchProfile.name)}」auto 模式</div>` : ''}
    `;
    confirmOverlay.style.display = 'flex';
    requestAnimationFrame(() => confirmOverlay.classList.add('show'));
  };

  document.getElementById('confirmCancel').onclick = () => {
    confirmOverlay.classList.remove('show');
    setTimeout(() => confirmOverlay.style.display = 'none', 250);
  };

  document.getElementById('confirmOk').onclick = async () => {
    const host = currentSite._host;
    const profiles = currentSite._profiles || [];
    const activeProfile = currentSite._activeProfile;
    const wildcard = generateWildcard(host);

    let switchProfile = (activeProfile && activeProfile.type === 'switch') ? activeProfile : profiles.find(p => p.type === 'switch');
    if (!switchProfile) return;

    const fixedProfile = profiles.find(p => p.type === 'fixed');
    const targetName = fixedProfile ? fixedProfile.name : 'direct';

    switchProfile.rules = switchProfile.rules || [];
    switchProfile.rules.unshift({ condition: wildcard, profileName: targetName });

    await msg({ action: 'saveProxyProfiles', profiles });
    await msg({ action: 'setActiveProxy', profileId: switchProfile.id });

    confirmOverlay.classList.remove('show');
    setTimeout(() => confirmOverlay.style.display = 'none', 250);
    showToast(`✓ 已添加 ${wildcard} → ${targetName}`);
    loadProfiles();
  };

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
