const tabThumbnails = {};
let switcherTabId = null;
console.log('[TabFlow] background service worker loaded');

async function captureTab(tabId, windowId) {
  try {
    const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 50 });
    if (dataUrl) tabThumbnails[tabId] = dataUrl;
  } catch(e) {}
}

chrome.tabs.onActivated.addListener(async (info) => {
  await new Promise(r => setTimeout(r, 400));
  await captureTab(info.tabId, info.windowId);
});

chrome.tabs.onUpdated.addListener(async (tabId, change) => {
  if (change.status !== 'complete') return;
  try {
    const tab = await chrome.tabs.get(tabId);
    if (tab.active && tab.url?.startsWith('http')) {
      await new Promise(r => setTimeout(r, 600));
      await captureTab(tabId, tab.windowId);
    }
  } catch(e) {}
});

chrome.tabs.onRemoved.addListener(id => { delete tabThumbnails[id]; });

chrome.commands.onCommand.addListener(command => {
  if (command === 'quick-switch') openSwitcher();
  if (command === 'favorites') openBookmarksOverlay();
  if (command === 'music') openMusicOverlay();
});

async function openSwitcher() {
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!activeTab) return;

  // Toggle off
  if (switcherTabId === activeTab.id) {
    closeSwitcherInTab(activeTab.id);
    return;
  }

  if (!tabThumbnails[activeTab.id] && activeTab.url?.startsWith('http')) {
    await captureTab(activeTab.id, activeTab.windowId);
  }

  const windows = await chrome.windows.getAll({ populate: true });
  const hasTabGroups = typeof chrome.tabGroups !== 'undefined';
  let tabGroups = [];
  try { if (hasTabGroups) tabGroups = await chrome.tabGroups.query({}); } catch(e) {}
  const winData = windows.filter(w => w.type === 'normal').map(w => ({
    id: w.id, focused: w.focused,
    tabs: w.tabs.map(t => ({
      id: t.id, title: t.title, url: t.url,
      favIconUrl: t.favIconUrl || '', active: t.active,
      windowId: t.windowId, index: t.index,
      groupId: t.groupId || -1,
      thumb: tabThumbnails[t.id] || ''
    }))
  }));

  let settings = {};
  try {
    const data = await chrome.storage.local.get('tabflow_settings');
    settings = data.tabflow_settings || {};
  } catch(e) {}

  const switcherData = { windows: winData, tabGroups, settings };

  // Inject CSS + switcher overlay into the active tab
  try {
    await chrome.scripting.insertCSS({ target: { tabId: activeTab.id }, files: ['css/switcher-inject.css'] });
    await chrome.scripting.executeScript({ target: { tabId: activeTab.id }, files: ['js/switcher-overlay.js'] });
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: (data) => { if (window.__tabflowBuild) window.__tabflowBuild(data); },
      args: [switcherData]
    });
    switcherTabId = activeTab.id;
    return;
  } catch(e) {}

  // Fallback: popup window (chrome:// pages)
  const cw = await chrome.windows.getCurrent();
  const w = Math.min(Math.max(Math.round(cw.width * 0.65), 650), 960);
  const h = Math.min(Math.max(Math.round(cw.height * 0.6), 380), 560);
  chrome.windows.create({
    url: 'switcher.html', type: 'popup', focused: true,
    width: w, height: h,
    left: Math.round(cw.left + (cw.width - w) / 2),
    top: Math.round(cw.top + (cw.height - h) / 2)
  });
}

async function closeSwitcherInTab(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const el = document.getElementById('tabflow-switcher-root');
        if (el) { el.classList.add('closing'); setTimeout(() => el.remove(), 220); }
      }
    });
  } catch(e) {}
  switcherTabId = null;
}

// ---- Music Overlay (Alt+3) ----
async function openMusicOverlay() {
  // Open as a standalone popup window so audio persists across tab navigation
  chrome.windows.create({
    url: 'music.html',
    type: 'popup',
    width: 960,
    height: 680,
    focused: true
  });
}

// ---- Bookmarks Overlay (Alt+2) ----
async function openBookmarksOverlay() {
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!activeTab) return;
  try {
    await chrome.scripting.insertCSS({ target: { tabId: activeTab.id }, files: ['css/switcher-inject.css'] });
    await chrome.scripting.executeScript({ target: { tabId: activeTab.id }, files: ['js/switcher-overlay.js'] });
    const tree = await chrome.bookmarks.getTree();
    const settings = await chrome.storage.local.get('tabflow_settings').then(d => d.tabflow_settings || {});
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: (data) => {
        // Apply theme colors first
        const themeColors = window.SWITCHER_THEME_COLORS;
        if (themeColors && data.settings?.theme) {
          const colors = themeColors[data.settings.theme] || themeColors.violet;
          // Create a temporary root to apply theme
        }
        if (window.__tabflowBookmarks) window.__tabflowBookmarks(data);
      },
      args: [{ tree, settings }]
    });
    // Also apply theme colors via inline style
    const themeName = settings.theme || 'violet';
    const swColors = { overlayBg:'rgba(0,0,0,.55)', panelBg1:'rgba(28,26,48,.97)', panelBg2:'rgba(22,20,30,.97)', border:'rgba(255,255,255,.08)', borderSoft:'rgba(255,255,255,.05)', accent:'#8b6bb3', accentLight:'#ab8ed1', pink:'#d68aa0', accentGlow:'rgba(139,107,179,.18)', accentBg:'rgba(139,107,179,.1)', hoverBg:'rgba(255,255,255,.05)', text:'rgba(255,255,255,.9)', textSoft:'rgba(255,255,255,.75)', textDim:'rgba(255,255,255,.25)', textFaint:'rgba(255,255,255,.15)', scrollbar:'rgba(139,107,179,.25)' };
    const swMap = { violet:swColors, ocean:{...swColors,accent:'#3fa9c4',accentLight:'#6cc3da',pink:'#5fb8cf',accentGlow:'rgba(63,169,196,.18)',accentBg:'rgba(63,169,196,.1)',scrollbar:'rgba(63,169,196,.25)'}, rose:{...swColors,accent:'#c65d74',accentLight:'#dd8598',pink:'#dd8598',accentGlow:'rgba(198,93,116,.18)',accentBg:'rgba(198,93,116,.1)',scrollbar:'rgba(198,93,116,.25)'}, emerald:{...swColors,accent:'#4a9c7a',accentLight:'#72bd9d',pink:'#6bc2a0',accentGlow:'rgba(74,156,122,.18)',accentBg:'rgba(74,156,122,.1)',scrollbar:'rgba(74,156,122,.25)'}, galaxy:{...swColors,accent:'#8b6bd6',accentLight:'#ab93e6',pink:'#d68aa0',accentGlow:'rgba(139,107,214,.2)',accentBg:'rgba(139,107,214,.1)',scrollbar:'rgba(139,107,214,.3)'}, aurora:{...swColors,accent:'#007acc',accentLight:'#3ba0e0',pink:'#569cd6',accentGlow:'rgba(0,122,204,.18)',accentBg:'rgba(0,122,204,.1)',scrollbar:'rgba(0,122,204,.3)'}, pureBlack:{...swColors,panelBg1:'rgba(10,10,10,.97)',panelBg2:'rgba(0,0,0,.97)',accent:'#fff',accentLight:'#e0e0e0',pink:'#ccc',accentGlow:'rgba(255,255,255,.08)',accentBg:'rgba(255,255,255,.04)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(255,255,255,.15)'}, blackRainbow:{...swColors,panelBg1:'rgba(10,10,10,.97)',panelBg2:'rgba(0,0,0,.97)',accent:'#a78bfa',accentLight:'#c4b5fd',pink:'#f472b6',accentGlow:'rgba(167,139,250,.18)',accentBg:'rgba(167,139,250,.1)',scrollbar:'rgba(167,139,250,.3)'}, whiteRainbow:{...swColors,overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b5cf6',accentLight:'#a78bfa',pink:'#ec4899',accentGlow:'rgba(139,92,246,.12)',accentBg:'rgba(139,92,246,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,92,246,.25)'}, whiteBlack:{...swColors,overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.12)',borderSoft:'rgba(0,0,0,.08)',accent:'#111',accentLight:'#333',pink:'#444',accentGlow:'rgba(0,0,0,.06)',accentBg:'rgba(0,0,0,.03)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.88)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(0,0,0,.2)'}, pureWhite:{...swColors,overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#333',accentLight:'#555',pink:'#666',accentGlow:'rgba(0,0,0,.06)',accentBg:'rgba(0,0,0,.03)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(0,0,0,.15)'}, lightViolet:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(239,233,247,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b6bb3',accentLight:'#ab8ed1',pink:'#d68aa0',accentGlow:'rgba(139,107,179,.12)',accentBg:'rgba(139,107,179,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,107,179,.3)'}, lightBlue:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(230,242,245,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#3fa9c4',accentLight:'#6cc3da',pink:'#5fb8cf',accentGlow:'rgba(63,169,196,.12)',accentBg:'rgba(63,169,196,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(63,169,196,.3)'}, lightRose:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(248,235,238,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#c65d74',accentLight:'#dd8598',pink:'#dd8598',accentGlow:'rgba(198,93,116,.12)',accentBg:'rgba(198,93,116,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(198,93,116,.3)'}, lightEmerald:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(231,245,238,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#4a9c7a',accentLight:'#72bd9d',pink:'#6bc2a0',accentGlow:'rgba(74,156,122,.12)',accentBg:'rgba(74,156,122,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(74,156,122,.3)'}, lightAmber:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(250,241,224,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#c99a4a',accentLight:'#dcb877',pink:'#dcb877',accentGlow:'rgba(201,154,74,.12)',accentBg:'rgba(201,154,74,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(201,154,74,.3)'}, lightSlate:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(239,233,224,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8a7862',accentLight:'#ab9a85',pink:'#ab9a85',accentGlow:'rgba(138,120,98,.1)',accentBg:'rgba(138,120,98,.07)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(138,120,98,.3)'}, lightGalaxy:{...swColors,overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(241,234,249,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b6bd6',accentLight:'#ab93e6',pink:'#c589b0',accentGlow:'rgba(139,107,214,.12)',accentBg:'rgba(139,107,214,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,107,214,.3)'} };
    const tc = swMap[themeName] || swColors;
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: (colors) => {
        const root = document.getElementById('tabflow-bm-root');
        if (root) { Object.entries(colors).forEach(([k,v]) => { root.style.setProperty('--sw-' + k.replace(/([A-Z])/g, '-$1').toLowerCase(), v); }); }
      },
      args: [tc]
    });
  } catch(e) {
    console.error('[TabFlow] Bookmarks overlay failed:', e);
    chrome.tabs.create({ url: 'newtab.html#bookmarks' });
  }
}

// ---- Netease Music API helpers ----
async function getNeteaseCookie() {
  const cookies = await chrome.cookies.getAll({ domain: 'music.163.com' });
  const cookieStr = cookies.map(c => `${c.name}=${c.value}`).join('; ');
  const musicU = cookies.find(c => c.name === 'MUSIC_U');
  return { cookieStr, hasLogin: !!musicU, musicU: musicU?.value };
}

async function neteaseApi(url, cookieStr, method='GET', body=null) {
  const opts = {
    method,
    headers: {
      'Cookie': cookieStr,
      'Referer': 'https://music.163.com',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  };
  if (body) opts.body = body;
  const res = await fetch(url, opts);
  const text = await res.text();
  try { return JSON.parse(text); } catch(e) { console.error('[TabFlow] Netease API parse error:', text.slice(0,200)); return null; }
}

function generateSwitchPac(switchProfile, allProfiles) {
  function resolveProxy(profileName) {
    if (!profileName || profileName === 'direct' || profileName === '[direct]') return 'DIRECT';
    if (profileName === '[system]') return 'DIRECT';
    const p = allProfiles.find(x => x.name === profileName);
    if (!p) return 'DIRECT';
    if (p.type === 'fixed') {
      const s = (p.scheme || 'http').toUpperCase();
      if (s.startsWith('SOCKS')) return `${s} ${p.host}:${p.port}`;
      if (s === 'HTTPS') return `HTTPS ${p.host}:${p.port}`;
      return `PROXY ${p.host}:${p.port}`;
    }
    if (p.type === 'pac') {
      if (p.pacScript && !p.pacUrl) {
        const m = p.pacScript.match(/return\s+["']?(PROXY|HTTPS|SOCKS4|SOCKS5)\s+([^"'\s;]+)/i);
        if (m) return `${m[1].toUpperCase()} ${m[2]}`;
      }
      return 'DIRECT';
    }
    return 'DIRECT';
  }
  const rules = switchProfile.rules || [];
  const defaultProxy = resolveProxy(switchProfile.defaultProfile);
  // Sort rules: PROXY/HTTPS/SOCKS rules first, then DIRECT
  // Within each group, longer (more specific) patterns first
  const sortedRules = [...rules].sort((a, b) => {
    const aProxy = resolveProxy(a.profileName);
    const bProxy = resolveProxy(b.profileName);
    const aDirect = aProxy === 'DIRECT';
    const bDirect = bProxy === 'DIRECT';
    if (aDirect !== bDirect) return aDirect ? 1 : -1;
    return (b.condition || '').length - (a.condition || '').length;
  });
  let conditions = sortedRules.map(r => {
    const pattern = r.condition || '';
    const proxy = resolveProxy(r.profileName);
    // Use shExpMatch (standard PAC function) as primary matcher
    // Also use dnsDomainIs for domain suffix patterns (*.domain.com)
    const domain = pattern.replace(/^\*\./, '.');
    return `    if (shExpMatch(host, "${pattern}") || dnsDomainIs(host, "${domain}")) return "${proxy}";`;
  }).join('\n');
  return `function FindProxyForURL(url, host) {\n${conditions}\n    return "${defaultProxy}";\n}`;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'switchToTab') {
    if (switcherTabId) closeSwitcherInTab(switcherTabId);
    chrome.tabs.update(message.tabId, { active: true });
    chrome.windows.update(message.windowId, { focused: true });
    sendResponse({ success: true });
  }
  if (message.action === 'closeTab') {
    chrome.tabs.remove(message.tabId);
    sendResponse({ success: true });
  }
  if (message.action === 'closeTabs') {
    chrome.tabs.remove(message.tabIds);
    sendResponse({ success: true });
  }
  if (message.action === 'closeWindow') {
    chrome.windows.remove(message.windowId);
    sendResponse({ success: true });
  }
  if (message.action === 'closeSwitcher') {
    if (switcherTabId) closeSwitcherInTab(switcherTabId);
    sendResponse({ success: true });
  }
  if (message.action === 'getAllTabs') {
    const hasTabGroups = typeof chrome.tabGroups !== 'undefined';
    console.log('[TabFlow] getAllTabs called, chrome.tabGroups available:', hasTabGroups);
    Promise.all([
      chrome.tabs.query({}),
      hasTabGroups ? chrome.tabGroups.query({}).catch(e => { console.error('[TabFlow] tabGroups.query error:', e); return []; }) : Promise.resolve([])
    ]).then(([tabs, tabGroups]) => {
      console.log('[TabFlow] tabs:', tabs.length, 'tabGroups:', tabGroups.length, tabGroups);
      sendResponse({ tabs, tabGroups });
    });
    return true;
  }
  if (message.action === 'getAllWindows') {
    chrome.windows.getAll({ populate: true }).then(windows => sendResponse({ windows }));
    return true;
  }
  if (message.action === 'getThumbnails') {
    sendResponse({ thumbnails: { ...tabThumbnails } });
  }
  if (message.action === 'moveTab') {
    chrome.tabs.move(message.tabId, { windowId: message.windowId, index: message.index ?? -1 });
    sendResponse({ success: true });
  }
  if (message.action === 'moveTabToGroup') {
    chrome.tabs.group({ tabIds: [message.tabId], groupId: message.groupId }).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  }
  if (message.action === 'ungroupTab') {
    chrome.tabs.ungroup(message.tabId).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  }
  if (message.action === 'getSettings') {
    chrome.storage.local.get('tabflow_settings').then(data => {
      sendResponse({ settings: data.tabflow_settings || {} });
    });
    return true;
  }
  if (message.action === 'setSettings') {
    chrome.storage.local.set({ tabflow_settings: message.settings });
    sendResponse({ success: true });
  }
  if (message.action === 'getShortcut') {
    chrome.commands.getAll().then(cmds => {
      const cmd = cmds.find(c => c.name === 'quick-switch');
      sendResponse({ shortcut: cmd?.shortcut || '未设置' });
    });
    return true;
  }
  if (message.action === 'muteTab') {
    chrome.tabs.update(message.tabId, { muted: message.muted });
    sendResponse({ success: true });
  }
  if (message.action === 'mediaTogglePlay') {
    chrome.scripting.executeScript({
      target: { tabId: message.tabId, allFrames: true },
      func: () => {
        const ms = Array.from(document.querySelectorAll('audio, video'));
        const m = ms.find(x => !x.paused) || ms.find(x => x.currentTime > 0) || ms[0];
        if (!m) return;
        if (m.paused) m.play().catch(() => {}); else m.pause();
      }
    }).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  }
  if (message.action === 'mediaSeek') {
    chrome.scripting.executeScript({
      target: { tabId: message.tabId, allFrames: true },
      func: (ratio) => {
        const ms = Array.from(document.querySelectorAll('audio, video'));
        const m = ms.find(x => !x.paused) || ms.find(x => x.currentTime > 0) || ms[0];
        if (m && isFinite(m.duration) && m.duration > 0) m.currentTime = ratio * m.duration;
      },
      args: [message.ratio]
    }).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  }
  if (message.action === 'getMediaInfo') {
    chrome.scripting.executeScript({
      target: { tabId: message.tabId, allFrames: true },
      func: () => {
        const medias = Array.from(document.querySelectorAll('audio, video'));
        let best = medias.find(m => !m.paused && !m.ended);
        if (!best) best = medias.find(m => m.currentTime > 0);
        if (!best) best = medias.find(m => isFinite(m.duration) && m.duration > 0);
        if (!best && medias.length) best = medias[0];
        const ogImg = document.querySelector('meta[property="og:image"]')?.content
          || document.querySelector('meta[property="og:image:url"]')?.content;
        const twImg = document.querySelector('meta[name="twitter:image"]')?.content;
        const poster = best?.poster;
        let ms = null;
        try { ms = navigator.mediaSession; } catch (e) {}
        const art = ms && ms.metadata && ms.metadata.artwork;
        const msArt = art && art.length ? art[art.length - 1].src : null;
        const msTitle = ms && ms.metadata ? ms.metadata.title : null;
        const msArtist = ms && ms.metadata ? ms.metadata.artist : null;
        const msState = ms ? ms.playbackState : 'none';
        const artwork = poster || msArt || ogImg || twImg || null;
        if (!best && !artwork && msState === 'none') return null;
        return {
          currentTime: best ? (best.currentTime || 0) : 0,
          duration: (best && isFinite(best.duration)) ? best.duration : 0,
          paused: best ? best.paused : (msState !== 'playing'),
          ended: best ? best.ended : false,
          artwork, title: msTitle, artist: msArtist, hasMedia: !!best
        };
      }
    }).then(results => {
      let info = null;
      for (const r of results) {
        if (r.result && r.result.artwork) { info = r.result; break; }
      }
      if (!info) { for (const r of results) { if (r.result && r.result.hasMedia) { info = r.result; break; } } }
      if (!info) { for (const r of results) { if (r.result) { info = r.result; break; } } }
      sendResponse({ info });
    }).catch(() => sendResponse({ info: null }));
    return true;
  }
  if (message.action === 'getTodos') {
    chrome.storage.local.get('tf_todos_v2').then(data => {
      sendResponse({ todos: data.tf_todos_v2 || [] });
    });
    return true;
  }
  if (message.action === 'saveTodos') {
    chrome.storage.local.set({ tf_todos_v2: message.todos });
    sendResponse({ success: true });
  }
  if (message.action === 'getCustomTypes') {
    chrome.storage.local.get('tf_custom_types').then(data => {
      sendResponse({ types: data.tf_custom_types || [] });
    });
    return true;
  }
  if (message.action === 'saveCustomTypes') {
    chrome.storage.local.set({ tf_custom_types: message.types });
    sendResponse({ success: true });
  }
  // Calendar storage
  if (message.action === 'getCalSubscriptions') {
    chrome.storage.local.get('tf_cal_subscriptions').then(data => {
      sendResponse({ data: data.tf_cal_subscriptions || [] });
    });
    return true;
  }
  if (message.action === 'saveCalSubscriptions') {
    chrome.storage.local.set({ tf_cal_subscriptions: message.data });
    sendResponse({ success: true });
  }
  if (message.action === 'getCalEventsCache') {
    chrome.storage.local.get('tf_cal_events_cache').then(data => {
      sendResponse({ data: data.tf_cal_events_cache || {} });
    });
    return true;
  }
  if (message.action === 'saveCalEventsCache') {
    chrome.storage.local.set({ tf_cal_events_cache: message.data });
    sendResponse({ success: true });
  }
  if (message.action === 'fetchIcal') {
    const attemptFetch = (attemptsLeft) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 90000);
      fetch(message.url, { signal: controller.signal, cache: 'no-store' })
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
        .then(text => { clearTimeout(timeout); sendResponse({ success: true, data: text }); })
        .catch(err => {
          clearTimeout(timeout);
          if (attemptsLeft > 0) {
            attemptFetch(attemptsLeft - 1);
          } else {
            const isAbort = err.name === 'AbortError';
            sendResponse({ success: false, error: isAbort ? 'timeout (90s)' : err.message });
          }
        });
    };
    attemptFetch(1);
    return true;
  }
  if (message.action === 'getCalLocalEvents') {
    chrome.storage.local.get('tf_cal_local_events').then(data => {
      sendResponse({ data: data.tf_cal_local_events || [] });
    });
    return true;
  }
  if (message.action === 'saveCalLocalEvents') {
    chrome.storage.local.set({ tf_cal_local_events: message.data });
    sendResponse({ success: true });
  }
  if (message.action === 'getCalIcalOverrides') {
    chrome.storage.local.get('tf_cal_ical_overrides').then(data => {
      sendResponse({ data: data.tf_cal_ical_overrides || {} });
    });
    return true;
  }
  if (message.action === 'saveCalIcalOverrides') {
    chrome.storage.local.set({ tf_cal_ical_overrides: message.data });
    sendResponse({ success: true });
  }
  if (message.action === 'setCalEventReminder') {
    const alarmName = 'cal_remind_' + message.eventId;
    const when = message.remindAt;
    const now = Date.now();
    chrome.alarms.create(alarmName, { when: when <= now ? now + 3000 : when });
    sendResponse({ success: true });
  }
  if (message.action === 'clearCalEventReminder') {
    chrome.alarms.clear('cal_remind_' + message.eventId);
    sendResponse({ success: true });
  }
  if (message.action === 'saveAutoBackup') {
    chrome.storage.local.set({ tf_todos_backup: message.data, tf_todos_backup_time: Date.now() });
    sendResponse({ success: true });
  }
  if (message.action === 'getAutoBackup') {
    chrome.storage.local.get(['tf_todos_backup', 'tf_todos_backup_time']).then(data => {
      sendResponse({ data: data.tf_todos_backup || null, time: data.tf_todos_backup_time || null });
    });
    return true;
  }
  if (message.action === 'setTodoReminder') {
    const alarmName = 'todo_remind_' + message.todoId;
    const when = message.remindAt;
    const now = Date.now();
    if (when <= now) {
      // Fire immediately if the time is in the past or now
      chrome.alarms.create(alarmName, { when: now + 3000 });
      console.log('[TabFlow] Reminder in past/now, firing in 3s:', alarmName, new Date(when).toLocaleString());
    } else {
      chrome.alarms.create(alarmName, { when });
      console.log('[TabFlow] Reminder set:', alarmName, 'at', new Date(when).toLocaleString(), 'in', Math.round((when-now)/1000), 'seconds');
    }
    sendResponse({ success: true });
  }
  if (message.action === 'clearTodoReminder') {
    chrome.alarms.clear('todo_remind_' + message.todoId);
    console.log('[TabFlow] Reminder cleared:', message.todoId);
    sendResponse({ success: true });
  }
  if (message.action === 'fetchWeather') {
    const url = message.url;
    fetch(url).then(r => r.json()).then(data => {
      sendResponse({ success: true, data });
    }).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  }
  if (message.action === 'exportAllData') {
    chrome.storage.local.get(null).then(allData => {
      const exportObj = { version: '2.3', type: 'tabflow-full-backup', data: allData, exportedAt: Date.now() };
      sendResponse({ exportData: exportObj });
    });
    return true;
  }
  if (message.action === 'importAllData') {
    const allData = message.data;
    if (!allData || typeof allData !== 'object') {
      sendResponse({ success: false, error: 'Invalid data' });
      return;
    }
    chrome.storage.local.clear().then(() => {
      chrome.storage.local.set(allData).then(() => {
        sendResponse({ success: true });
      });
    });
    return true;
  }

  if (message.action === 'getProxyProfiles') {
    chrome.storage.local.get(['tf_proxy_profiles', 'tf_proxy_active']).then(data => {
      sendResponse({ profiles: data.tf_proxy_profiles || [], active: data.tf_proxy_active || 'direct' });
    });
    return true;
  }
  if (message.action === 'saveProxyProfiles') {
    chrome.storage.local.set({ tf_proxy_profiles: message.profiles }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'setActiveProxy') {
    const profileId = message.profileId;
    if (profileId === 'direct') {
      chrome.proxy.settings.clear({ scope: 'regular' }, () => {
        chrome.storage.local.set({ tf_proxy_active: 'direct' });
        sendResponse({ success: true });
      });
      return true;
    }
    if (profileId === 'system') {
      chrome.proxy.settings.set({ value: { mode: 'system' }, scope: 'regular' }, () => {
        chrome.storage.local.set({ tf_proxy_active: 'system' });
        sendResponse({ success: true });
      });
      return true;
    }
    chrome.storage.local.get('tf_proxy_profiles').then(data => {
      const profiles = data.tf_proxy_profiles || [];
      const profile = profiles.find(p => p.id === profileId);
      let config;
      if (!profile || profile.type === 'direct') {
        config = { mode: 'direct' };
      } else if (profile.type === 'fixed') {
        config = { mode: 'fixed_servers', rules: { singleProxy: { scheme: profile.scheme || 'http', host: profile.host, port: parseInt(profile.port) } } };
        if (profile.bypassList && profile.bypassList.length) {
          config.rules.bypassList = profile.bypassList;
        }
      } else if (profile.type === 'pac') {
        if (profile.pacUrl) {
          config = { mode: 'pac_script', pacScript: { url: profile.pacUrl } };
        } else {
          config = { mode: 'pac_script', pacScript: { data: profile.pacScript || '' } };
        }
      } else if (profile.type === 'switch') {
        const rules = profile.rules || [];
        const nonDirectRules = rules.filter(r => r.profileName && r.profileName !== 'direct');
        const directPatterns = rules.filter(r => !r.profileName || r.profileName === 'direct')
          .map(r => r.condition).filter(Boolean);
        const uniqueProfileNames = new Set(nonDirectRules.map(r => r.profileName));

        console.log('[TabFlow] Switch profile:', profile.name, 'nonDirect:', nonDirectRules.length, 'unique:', uniqueProfileNames.size, 'names:', [...uniqueProfileNames]);

        // Check if any non-DIRECT rule points to a PAC-type profile
        const pacProfileUsed = nonDirectRules.find(r => {
          const p = profiles.find(x => x.name === r.profileName);
          return p && p.type === 'pac';
        });

        if (pacProfileUsed) {
          // Cannot nest PAC inside PAC — use the PAC profile directly
          // This is equivalent to directly selecting that PAC profile
          const tp = profiles.find(x => x.name === pacProfileUsed.profileName);
          if (tp.pacUrl) {
            config = { mode: 'pac_script', pacScript: { url: tp.pacUrl } };
            console.log('[TabFlow] Using PAC profile directly (URL):', tp.name, tp.pacUrl);
          } else {
            config = { mode: 'pac_script', pacScript: { data: tp.pacScript || '' } };
            console.log('[TabFlow] Using PAC profile directly (script):', tp.name, 'length:', (tp.pacScript||'').length);
          }
        } else if (uniqueProfileNames.size === 1 && nonDirectRules.length > 0) {
          // All proxy rules point to same fixed profile → use fixed_servers
          const targetName = [...uniqueProfileNames][0];
          const tp = profiles.find(x => x.name === targetName);
          if (tp && tp.type === 'fixed') {
            config = {
              mode: 'fixed_servers',
              rules: {
                singleProxy: { scheme: tp.scheme || 'http', host: tp.host, port: parseInt(tp.port) },
                bypassList: directPatterns.length ? directPatterns : ['localhost', '127.0.0.1']
              }
            };
            console.log('[TabFlow] Using fixed_servers:', tp.name, tp.host + ':' + tp.port);
          } else {
            const pacScript = generateSwitchPac(profile, profiles);
            config = { mode: 'pac_script', pacScript: { data: pacScript } };
          }
        } else {
          // Multiple fixed proxies → generate PAC
          const pacScript = generateSwitchPac(profile, profiles);
          config = { mode: 'pac_script', pacScript: { data: pacScript } };
          console.log('[TabFlow] Using generated PAC (multiple fixed proxies)');
        }
      } else {
        config = { mode: 'direct' };
      }
      chrome.proxy.settings.set({ value: config, scope: 'regular' }, () => {
        const err = chrome.runtime.lastError;
        if (err) {
          console.error('[TabFlow] Proxy set error:', err);
          sendResponse({ success: false, error: err.message });
        } else {
          // Verify settings were applied
          chrome.proxy.settings.get({}, (details) => {
            console.log('[TabFlow] Proxy mode applied:', details.value?.mode, 'for profile:', profileId);
            if (config.mode === 'pac_script' && config.pacScript?.data) {
              console.log('[TabFlow] Generated PAC script:\n', config.pacScript.data);
            }
          });
          chrome.storage.local.set({ tf_proxy_active: profileId || 'direct' });
          sendResponse({ success: true });
        }
      });
    });
    return true;
  }
  if (message.action === 'clearProxy') {
    chrome.proxy.settings.clear({ scope: 'regular' }, () => {
      chrome.storage.local.set({ tf_proxy_active: 'direct' });
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'importSwitchyOmega') {
    const backup = message.data;
    const profiles = [];
    for (const key of Object.keys(backup)) {
      if (!key.startsWith('+')) continue;
      const p = backup[key];
      if (!p || !p.profileType) continue;
      if (p.name && p.name.startsWith('[')) continue;
      const base = { id: 'sw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8), name: p.name || key.slice(1), color: p.color || '#7c3aed' };
      if (p.profileType === 'FixedProfile') {
        const fp = p.fallbackProxy || {};
        profiles.push({ ...base, type: 'fixed', host: fp.host || '', port: fp.port || 0, scheme: fp.scheme || 'http', bypassList: (p.bypassList || []).map(b => b.pattern || b).filter(Boolean) });
      } else if (p.profileType === 'PacProfile') {
        profiles.push({ ...base, type: 'pac', pacUrl: p.pacUrl || '', pacScript: p.pacScript || '' });
      } else if (p.profileType === 'SwitchProfile') {
        profiles.push({ ...base, type: 'switch', rules: (p.rules || []).map(r => ({ condition: r.condition?.pattern || '', profileName: r.profileName || '' })), defaultProfile: p.defaultProfileName || 'direct' });
      }
    }
    chrome.storage.local.get('tf_proxy_profiles').then(data => {
      const existing = data.tf_proxy_profiles || [];
      chrome.storage.local.set({ tf_proxy_profiles: [...existing, ...profiles] });
      sendResponse({ success: true, count: profiles.length });
    });
    return true;
  }
  if (message.action === 'openTabFlow') {
    chrome.tabs.create({ url: 'newtab.html' });
    sendResponse({ success: true });
  }
  if (message.action === 'openProxyView') {
    chrome.tabs.create({ url: 'newtab.html#proxy' });
    sendResponse({ success: true });
  }
  if (message.action === 'getProxyDebug') {
    chrome.proxy.settings.get({}, (details) => {
      sendResponse({ settings: details.value, lastError: _lastProxyError });
    });
    return true;
  }
  // ---- Favorites handlers ----
  if (message.action === 'addFavorite') {
    chrome.storage.local.get('tf_favorites').then(data => {
      const favs = data.tf_favorites || [];
      favs.unshift({ id: Date.now().toString(36)+Math.random().toString(36).slice(2,5), url: message.url, title: message.title, favicon: message.favicon||'', note: '', tags: [], createdAt: Date.now() });
      chrome.storage.local.set({ tf_favorites: favs });
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'getFavorites') {
    chrome.storage.local.get('tf_favorites').then(data => {
      sendResponse({ data: data.tf_favorites || [] });
    });
    return true;
  }
  if (message.action === 'removeFavorite') {
    chrome.storage.local.get('tf_favorites').then(data => {
      const favs = (data.tf_favorites || []).filter(f => f.id !== message.id);
      chrome.storage.local.set({ tf_favorites: favs });
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'updateFavorite') {
    chrome.storage.local.get('tf_favorites').then(data => {
      const favs = data.tf_favorites || [];
      const idx = favs.findIndex(f => f.id === message.id);
      if (idx >= 0) { Object.assign(favs[idx], message.updates); chrome.storage.local.set({ tf_favorites: favs }); }
      sendResponse({ success: true });
    });
    return true;
  }
  // ---- Netease Music handlers ----
  if (message.action === 'neteaseLoginStatus') {
    getNeteaseCookie().then(({ cookieStr, hasLogin, musicU }) => {
      console.log('[TabFlow] Netease cookie check:', hasLogin, 'MUSIC_U:', musicU ? 'present' : 'missing');
      if (!hasLogin) { sendResponse({ loggedIn: false }); return; }
      neteaseApi('https://music.163.com/api/w/nuser/account/get', cookieStr).then(data => {
        console.log('[TabFlow] Netease account:', data?.account?.userName || data?.profile?.nickname || 'unknown');
        const account = data?.account;
        const profile = data?.profile;
        if (account || profile) {
          sendResponse({ loggedIn: true, profile: { ...account, ...profile } });
        } else {
          sendResponse({ loggedIn: true, profile: { userId: 0, nickname: '网易云用户' } });
        }
      }).catch(e => {
        console.error('[TabFlow] Netease login check failed:', e);
        sendResponse({ loggedIn: false, error: e.message });
      });
    });
    return true;
  }
  if (message.action === 'neteaseUserPlaylists') {
    getNeteaseCookie().then(({ cookieStr }) => {
      neteaseApi('https://music.163.com/api/user/playlist/?uid=' + message.uid + '&limit=100&offset=0', cookieStr).then(data => {
        console.log('[TabFlow] Netease playlists:', data?.playlist?.length || 0);
        sendResponse({ data: data?.playlist || [] });
      }).catch(e => { console.error('[TabFlow] Netease playlists failed:', e); sendResponse({ data: [], error: e.message }); });
    });
    return true;
  }
  if (message.action === 'neteasePlaylistDetail') {
    getNeteaseCookie().then(({ cookieStr }) => {
      neteaseApi('https://music.163.com/api/v6/playlist/detail?id=' + message.id + '&n=1000', cookieStr).then(data => {
        const songs = data?.playlist?.tracks || data?.result?.tracks || [];
        console.log('[TabFlow] Netease playlist songs:', songs.length);
        sendResponse({ data: { tracks: songs, playlist: data?.playlist } });
      }).catch(e => { console.error('[TabFlow] Netease playlist detail failed:', e); sendResponse({ data: null, error: e.message }); });
    });
    return true;
  }
  if (message.action === 'neteaseSongUrl') {
    getNeteaseCookie().then(({ cookieStr }) => {
      neteaseApi('https://music.163.com/api/song/enhance/player/url/v1?ids=[' + message.id + ']&level=standard&encodeType=mp3', cookieStr).then(data => {
        const url = data?.data?.[0]?.url;
        console.log('[TabFlow] Netease song url:', message.id, url ? 'found' : 'missing');
        sendResponse({ url });
      }).catch(e => { console.error('[TabFlow] Netease song url failed:', e); sendResponse({ url: null, error: e.message }); });
    });
    return true;
  }
  if (message.action === 'neteaseSongLyric') {
    getNeteaseCookie().then(({ cookieStr }) => {
      neteaseApi('https://music.163.com/api/song/lyric?id=' + message.id + '&lv=1&kv=1&tv=-1', cookieStr).then(data => {
        sendResponse({ lyric: data?.lrc?.lyric || '' });
      }).catch(e => { sendResponse({ lyric: '', error: e.message }); });
    });
    return true;
  }
  if (message.action === 'neteaseSearch') {
    getNeteaseCookie().then(({ cookieStr }) => {
      const body = 's=' + encodeURIComponent(message.keyword) + '&type=1&limit=30&offset=0';
      neteaseApi('https://music.163.com/api/search/get', cookieStr, 'POST', body).then(data => {
        console.log('[TabFlow] Netease search results:', data?.result?.songs?.length || 0);
        sendResponse({ data: data?.result?.songs || [] });
      }).catch(e => { sendResponse({ data: [], error: e.message }); });
    });
    return true;
  }
  if (message.action === 'neteaseLogout') {
    chrome.cookies.getAll({ domain: 'music.163.com' }).then(cookies => {
      cookies.forEach(c => chrome.cookies.remove({ url: 'https://music.163.com' + c.path, name: c.name }));
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'getDrafts') {
    chrome.storage.local.get('tf_todo_drafts').then(data => {
      sendResponse({ drafts: data.tf_todo_drafts || [] });
    });
    return true;
  }
  if (message.action === 'saveDraft') {
    chrome.storage.local.get('tf_todo_drafts').then(data => {
      const drafts = data.tf_todo_drafts || [];
      drafts.unshift(message.draft);
      chrome.storage.local.set({ tf_todo_drafts: drafts });
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'deleteDraft') {
    chrome.storage.local.get('tf_todo_drafts').then(data => {
      const drafts = (data.tf_todo_drafts || []).filter(d => d.id !== message.draftId);
      chrome.storage.local.set({ tf_todo_drafts: drafts });
      sendResponse({ success: true });
    });
    return true;
  }
  if (message.action === 'enableAutoBackup') {
    chrome.alarms.create('auto_daily_backup', { periodInMinutes: 1440 });
    runAutoBackup();
    sendResponse({ success: true });
  }
  if (message.action === 'disableAutoBackup') {
    chrome.alarms.clear('auto_daily_backup');
    sendResponse({ success: true });
  }
});

chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === 'auto_daily_backup') {
    runAutoBackup();
    return;
  }
  if (alarm.name.startsWith('cal_remind_')) {
    const eventId = alarm.name.replace('cal_remind_', '');
    chrome.storage.local.get('tf_cal_local_events').then(data => {
      const ev = (data.tf_cal_local_events || []).find(e => e.id === eventId);
      if (ev) {
        const timeInfo = ev.allDay ? '' : '\n' + new Date(ev.start).toLocaleString('zh-CN');
        chrome.notifications.create('cal_notify_' + eventId, {
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: 'TabFlow - 日程提醒',
          message: ev.title + timeInfo,
          priority: 2,
          requireInteraction: true
        }, (notifId) => {
          if (chrome.runtime.lastError) {
            console.error('[TabFlow] Notification failed:', chrome.runtime.lastError.message);
          }
        });
      }
    });
    return;
  }
  if (!alarm.name.startsWith('todo_remind_')) return;
  const todoId = alarm.name.replace('todo_remind_', '');
  chrome.storage.local.get('tf_todos_v2').then(data => {
    const todo = (data.tf_todos_v2 || []).find(t => t.id === todoId);
    if (todo && !todo.done) {
      const priorityLabel = todo.priority === 'high' ? '❗高优先级' : todo.priority === 'mid' ? '⬆ 中优先级' : '';
      const dueInfo = todo.dueDate ? '\n截止: ' + new Date(todo.dueDate).toLocaleString('zh-CN') : '';
      chrome.notifications.create('todo_notify_' + todoId, {
        type: 'basic',
        iconUrl: chrome.runtime.getURL('icons/icon128.png'),
        title: 'TabFlow - 待办提醒',
        message: todo.title + (priorityLabel ? ' [' + priorityLabel + ']' : '') + dueInfo,
        priority: 2,
        requireInteraction: true
      }, (notifId) => {
        if (chrome.runtime.lastError) {
          console.error('[TabFlow] Notification failed:', chrome.runtime.lastError.message);
        } else {
          console.log('[TabFlow] Notification shown:', notifId);
        }
      });
    }
  });
});

// Catch PAC script errors — this fires when the PAC script has a syntax error
// or throws an exception during evaluation
let _lastProxyError = null;
if (chrome.proxy.onProxyError) {
  chrome.proxy.onProxyError.addListener((error) => {
    console.error('[TabFlow] Proxy error:', error);
    _lastProxyError = { error: error.error || 'unknown', details: error.details || '', fatal: error.fatal, time: Date.now() };
  });
}
if (chrome.proxy.onError) {
  chrome.proxy.onError.addListener((error) => {
    console.error('[TabFlow] Proxy onError:', error);
    _lastProxyError = { error: error.error || 'unknown', details: error.details || '', fatal: error.fatal, time: Date.now() };
  });
}

chrome.notifications.onClicked.addListener(notifId => {
  if (notifId.startsWith('cal_notify_')) {
    chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html#calendar') });
    chrome.notifications.clear(notifId);
    return;
  }
  if (!notifId.startsWith('todo_notify_')) return;
  chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html#todo') });
  chrome.notifications.clear(notifId);
});

chrome.notifications.onButtonClicked.addListener((notifId, btnIdx) => {
  if (!notifId.startsWith('todo_notify_')) return;
  const todoId = notifId.replace('todo_notify_', '');
  if (btnIdx === 0) {
    chrome.storage.local.get('tf_todos_v2').then(data => {
      const todos = data.tf_todos_v2 || [];
      const todo = todos.find(t => t.id === todoId);
      if (todo) {
        todo.done = true; todo.status = 'completed';
        todo.completedAt = Date.now(); todo.updatedAt = Date.now();
        chrome.storage.local.set({ tf_todos_v2: todos });
      }
    });
  }
  chrome.notifications.clear(notifId);
});

function runAutoBackup() {
  chrome.storage.local.get(null).then(allData => {
    const exportObj = { version: '2.3', type: 'tabflow-full-backup', data: allData, exportedAt: Date.now(), autoBackup: true };
    const json = JSON.stringify(exportObj, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const reader = new FileReader();
    reader.onload = () => {
      chrome.downloads.download({
        url: reader.result,
        filename: 'TabFlow/tabflow-auto-backup.json',
        conflictAction: 'overwrite',
        saveAs: false
      }, () => {
        console.log('[TabFlow] Auto backup completed');
      });
    };
    reader.readAsDataURL(blob);
  });
}

chrome.storage.local.get('tabflow_settings').then(data => {
  const s = data.tabflow_settings || {};
  if (s.autoBackup) {
    chrome.alarms.get('auto_daily_backup', alarm => {
      if (!alarm) chrome.alarms.create('auto_daily_backup', { periodInMinutes: 1440 });
    });
  }
});

// Restore reminder alarms on service worker startup
chrome.storage.local.get('tf_todos_v2').then(data => {
  const todos = data.tf_todos_v2 || [];
  const now = Date.now();
  todos.forEach(todo => {
    if (todo.remindAt && !todo.done && todo.remindAt > now) {
      chrome.alarms.get('todo_remind_' + todo.id, existing => {
        if (!existing) {
          chrome.alarms.create('todo_remind_' + todo.id, { when: todo.remindAt });
          console.log('[TabFlow] Restored reminder alarm for:', todo.title);
        }
      });
    }
  });
});

// Restore calendar event reminder alarms on service worker startup
chrome.storage.local.get('tf_cal_local_events').then(data => {
  const events = data.tf_cal_local_events || [];
  const now = Date.now();
  events.forEach(ev => {
    if (ev.nextRemindAt && ev.nextRemindAt > now) {
      chrome.alarms.get('cal_remind_' + ev.id, existing => {
        if (!existing) {
          chrome.alarms.create('cal_remind_' + ev.id, { when: ev.nextRemindAt });
          console.log('[TabFlow] Restored calendar reminder alarm for:', ev.title);
        }
      });
    }
  });
});
