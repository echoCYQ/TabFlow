document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('popupList');
  const activeDot = document.getElementById('activeDot');
  const activeName = document.getElementById('activeName');

  function msg(d) { return new Promise(r => chrome.runtime.sendMessage(d, r)); }

  const typeIcons = { fixed: '🔒', pac: '📜', switch: '🔀', direct: '🌐', system: '⚙️' };
  const typeLabels = { fixed: 'HTTP/SOCKS', pac: 'PAC', switch: '自动切换', direct: '直连', system: '系统' };

  // State shared between left and right panels
  let _profiles = [];
  let _activeId = 'direct';
  let _activeProfile = null;
  let _host = '';
  let _url = '';

  async function loadProfiles() {
    const res = await msg({ action: 'getProxyProfiles' });
    _profiles = res?.profiles || [];
    _activeId = res?.active || 'direct';
    _activeProfile = _profiles.find(p => p.id === _activeId);

    const activeColor = _activeProfile ? _activeProfile.color : '#64748b';
    activeDot.style.background = activeColor;
    activeDot.style.color = activeColor;
    activeName.textContent = _activeProfile ? _activeProfile.name : (_activeId === 'system' ? '系统代理' : '直连 (无代理)');

    list.innerHTML = '';
    addItem({ id: 'direct', name: '直连', sub: '不使用代理', icon: '🌐', color: '#64748b' }, _activeId);
    addItem({ id: 'system', name: '系统代理', sub: '跟随系统设置', icon: '⚙️', color: '#94a3b8' }, _activeId);

    if (_profiles.length) {
      const sep = document.createElement('div');
      sep.className = 'popup-separator';
      list.appendChild(sep);
      _profiles.forEach(p => {
        let sub = '';
        if (p.type === 'fixed') sub = `${(p.scheme || 'http').toUpperCase()} ${p.host}:${p.port}`;
        else if (p.type === 'pac') sub = p.pacUrl || 'PAC Script';
        else if (p.type === 'switch') sub = `${(p.rules || []).length} 条规则`;
        addItem({ id: p.id, name: p.name, sub, icon: typeIcons[p.type] || '🌐', color: p.color, badge: typeLabels[p.type] }, _activeId);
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
      if (data.id === 'direct') await msg({ action: 'clearProxy' });
      else await msg({ action: 'setActiveProxy', profileId: data.id });
      loadProfiles();
    };
    list.appendChild(item);
  }

  function escHtml(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  // Right column: detect current site
  async function detectCurrentSite() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentSite = document.getElementById('currentSite');
    const siteMatchInfo = document.getElementById('siteMatchInfo');
    const addSection = document.getElementById('addSection');
    const noSite = document.getElementById('noSite');

    if (!tabs[0] || !tabs[0].url) {
      currentSite.style.display = 'none';
      siteMatchInfo.style.display = 'none';
      addSection.style.display = 'none';
      noSite.style.display = 'flex';
      return;
    }

    try { const u = new URL(tabs[0].url); _host = u.hostname; _url = tabs[0].url; } catch(e) {
      currentSite.style.display = 'none'; siteMatchInfo.style.display = 'none'; addSection.style.display = 'none'; noSite.style.display = 'flex'; return;
    }
    if (!_host) { currentSite.style.display = 'none'; siteMatchInfo.style.display = 'none'; addSection.style.display = 'none'; noSite.style.display = 'flex'; return; }

    noSite.style.display = 'none';
    currentSite.style.display = 'block';
    document.getElementById('currentUrl').textContent = _url.length > 60 ? _url.slice(0, 60) + '...' : _url;
    document.getElementById('currentDomain').textContent = _host;

    // Check match across ALL switch profiles (not just active)
    const switchProfiles = _profiles.filter(p => p.type === 'switch');
    if (switchProfiles.length === 0) {
      siteMatchInfo.style.display = 'flex';
      siteMatchInfo.className = 'popup-site-match-info no-auto';
      siteMatchInfo.innerHTML = '没有 auto 配置，请先在代理设置中创建';
      addSection.style.display = 'none';
      return;
    }

    // Search all switch profiles for matching rules — collect ALL matches
    const allMatches = [];
    for (const sw of switchProfiles) {
      const rules = sw.rules || [];
      for (const r of rules) {
        const cond = r.condition || '';
        const domain = cond.replace(/^\*\./, '.');
        if (_host.endsWith(domain) || _host.indexOf(cond.replace(/^\*/, '').replace(/\*$/, '')) >= 0) {
          const targetProxy = _profiles.find(p => p.name === r.profileName);
          const proxyDetail = targetProxy && targetProxy.type === 'fixed'
            ? ` (${targetProxy.scheme || 'http'}://${targetProxy.host}:${targetProxy.port})`
            : '';
          allMatches.push({ sw, rule: r, targetProxy, proxyDetail, isActive: sw.id === _activeId });
        }
      }
    }

    if (allMatches.length > 0) {
      siteMatchInfo.style.display = 'block';
      let html = '';
      allMatches.forEach((m, idx) => {
        const cls = m.isActive ? 'matched' : 'not-matched';
        const status = m.isActive ? '✓ 当前生效' : `<button class="popup-switch-to-btn" data-swid="${m.sw.id}" style="padding:3px 10px;border-radius:6px;border:1px solid rgba(139,92,246,.3);background:rgba(139,92,246,.1);color:#a78bfa;cursor:pointer;font-size:.72rem;font-weight:600;transition:all .2s;margin-left:6px">切换</button>`;
        html += `<div class="popup-match-item ${cls}" style="padding:6px 0;${idx < allMatches.length-1 ? 'border-bottom:1px solid rgba(255,255,255,.04)' : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div>
              <span style="font-family:monospace;color:#a78bfa">${m.rule.condition}</span>
              → <span style="color:#a78bfa">${m.rule.profileName}${m.proxyDetail}</span>
            </div>
            ${status}
          </div>
          <div style="font-size:.72rem;color:rgba(255,255,255,.4);margin-top:2px">配置：${escHtml(m.sw.name)}</div>
        </div>`;
      });
      siteMatchInfo.className = 'popup-site-match-info matched';
      siteMatchInfo.innerHTML = html;
      addSection.style.display = 'none';
      // Wire switch buttons
      siteMatchInfo.querySelectorAll('.popup-switch-to-btn').forEach(btn => {
        btn.onclick = async () => {
          await msg({ action: 'setActiveProxy', profileId: btn.dataset.swid });
          loadProfiles();
        };
      });
    } else {
      siteMatchInfo.style.display = 'flex';
      siteMatchInfo.className = 'popup-site-match-info not-matched';
      siteMatchInfo.innerHTML = '⚠ 未匹配任何规则，可在下方添加';

      // Show add section
      addSection.style.display = 'block';
      const wildcard = generateWildcard(_host);
      document.getElementById('addWildcard').value = wildcard;

      // Populate proxy select (fixed profiles + direct)
      const proxySelect = document.getElementById('addProxySelect');
      proxySelect.innerHTML = '<option value="direct">直连</option>' +
        _profiles.filter(p => p.type === 'fixed').map(p => `<option value="${escHtml(p.name)}">${escHtml(p.name)} (${p.host}:${p.port})</option>`).join('');
      // Default to first fixed profile
      const firstFixed = _profiles.find(p => p.type === 'fixed');
      if (firstFixed) proxySelect.value = firstFixed.name;

      // Populate switch profile select
      const switchSelect = document.getElementById('addSwitchSelect');
      switchSelect.innerHTML = switchProfiles.map(sw => `<option value="${sw.id}" ${sw.id === _activeId ? 'selected' : ''}>${escHtml(sw.name)}</option>`).join('');
    }
  }

  function generateWildcard(host) {
    const parts = host.split('.');
    let wildcard = '*.' + parts.slice(-2).join('.');
    if (parts.length >= 3 && ['com','cn','org','net'].includes(parts[parts.length-2])) {
      wildcard = '*.' + parts.slice(-3).join('.');
    }
    return wildcard;
  }

  // Confirm add button
  document.getElementById('confirmAddBtn').onclick = async () => {
    const wildcard = document.getElementById('addWildcard').value.trim();
    const proxyName = document.getElementById('addProxySelect').value;
    const switchId = document.getElementById('addSwitchSelect').value;
    if (!wildcard) { showToast('请输入匹配规则'); return; }

    // Re-fetch latest profiles
    const res = await msg({ action: 'getProxyProfiles' });
    const profiles = res?.profiles || [];
    const swProfile = profiles.find(p => p.id === switchId);
    if (!swProfile || swProfile.type !== 'switch') { showToast('找不到 auto 配置'); return; }

    // Check duplicate
    const rules = swProfile.rules || [];
    if (rules.some(r => r.condition === wildcard)) { showToast('规则已存在'); return; }

    // Add rule
    swProfile.rules = rules;
    swProfile.rules.unshift({ condition: wildcard, profileName: proxyName });

    await msg({ action: 'saveProxyProfiles', profiles });
    await msg({ action: 'setActiveProxy', profileId: switchId });
    showToast(`✓ 已添加 ${wildcard} → ${proxyName}`);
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

  document.getElementById('openTabFlow').onclick = () => { chrome.tabs.create({ url: 'newtab.html' }); window.close(); };
  document.getElementById('openProxySettings').onclick = () => { chrome.tabs.create({ url: 'newtab.html#proxy' }); window.close(); };

  // Cert bypass toggle
  const certRow = document.getElementById('certBypassRow');
  const certToggle = document.getElementById('certBypassToggle');
  msg({ action: 'getCertBypassSetting' }).then(res => {
    if (res?.enabled) {
      certRow.style.display = 'block';
      certToggle.checked = true;
    } else {
      // Check if current site matches proxy rules — only show toggle for proxy-matched sites
      if (currentSite._host && currentSite._profiles) {
        // Also show if any switch profile exists
        const hasSwitch = currentSite._profiles.some(p => p.type === 'switch');
        if (hasSwitch) {
          certRow.style.display = 'block';
          certToggle.checked = false;
        }
      }
    }
  });
  certToggle.addEventListener('change', async () => {
    await msg({ action: 'setCertBypassSetting', enabled: certToggle.checked });
    showToast(certToggle.checked ? '✓ 已开启证书错误自动跳过' : '已关闭证书错误跳过');
  });

  loadProfiles();
});
