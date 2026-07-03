let switcherWindowId = null;
const tabThumbnails = {};
let originWindowId = null;

async function captureTab(tabId, windowId) {
  try {
    const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 50 });
    if (dataUrl) tabThumbnails[tabId] = dataUrl;
  } catch(e) {}
}

chrome.tabs.onActivated.addListener(async (info) => {
  if (switcherWindowId && info.windowId === switcherWindowId) return;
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

async function captureAllWindows() {
  const windows = await chrome.windows.getAll({ populate: true });
  for (const win of windows) {
    if (win.type !== 'normal' || win.id === switcherWindowId) continue;
    const active = win.tabs.find(t => t.active);
    if (!active || tabThumbnails[active.id]) continue;
    try {
      await chrome.windows.update(win.id, { focused: true });
      await new Promise(r => setTimeout(r, 250));
      await captureTab(active.id, win.id);
    } catch(e) {}
  }
  if (originWindowId) {
    try { await chrome.windows.update(originWindowId, { focused: true }); } catch(e) {}
  }
}

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-switch') {
    if (switcherWindowId !== null) {
      try { await chrome.windows.remove(switcherWindowId); } catch(e) {}
      switcherWindowId = null;
      return;
    }

    const cw = await chrome.windows.getCurrent();
    originWindowId = cw.id;

    const activeTab = (await chrome.tabs.query({ active: true, windowId: cw.id }))[0];
    if (activeTab && !tabThumbnails[activeTab.id]) {
      await captureTab(activeTab.id, cw.id);
    }

    const sw = Math.round(cw.width * 0.65);
    const sh = Math.round(cw.height * 0.6);
    const w = Math.min(Math.max(sw, 650), 960);
    const h = Math.min(Math.max(sh, 380), 560);
    const left = Math.round(cw.left + (cw.width - w) / 2);
    const top = Math.round(cw.top + (cw.height - h) / 2);

    const win = await chrome.windows.create({
      url: 'switcher.html', type: 'popup', width: w, height: h, left, top
    });
    switcherWindowId = win.id;

    captureAllWindows();
  }
});

chrome.windows.onRemoved.addListener(id => {
  if (id === switcherWindowId) switcherWindowId = null;
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'switchToTab') {
    chrome.tabs.update(message.tabId, { active: true });
    chrome.windows.update(message.windowId, { focused: true });
    if (switcherWindowId) {
      chrome.windows.remove(switcherWindowId).catch(() => {});
      switcherWindowId = null;
    }
    sendResponse({ success: true });
  }
  if (message.action === 'closeTab') {
    chrome.tabs.remove(message.tabId);
    sendResponse({ success: true });
  }
  if (message.action === 'closeSwitcher') {
    if (switcherWindowId) {
      chrome.windows.remove(switcherWindowId).catch(() => {});
      switcherWindowId = null;
    }
    if (originWindowId) chrome.windows.update(originWindowId, { focused: true }).catch(() => {});
    sendResponse({ success: true });
  }
  if (message.action === 'getAllTabs') {
    chrome.tabs.query({}).then(tabs => {
      sendResponse({ tabs: tabs.filter(t => !(switcherWindowId && t.windowId === switcherWindowId)) });
    });
    return true;
  }
  if (message.action === 'getAllWindows') {
    chrome.windows.getAll({ populate: true }).then(windows => {
      sendResponse({
        windows: windows.filter(w => w.id !== switcherWindowId).map(w => ({
          ...w, tabs: w.tabs.filter(t => !(switcherWindowId && t.windowId === switcherWindowId))
        }))
      });
    });
    return true;
  }
  if (message.action === 'getThumbnails') {
    sendResponse({ thumbnails: { ...tabThumbnails } });
  }
  if (message.action === 'moveTab') {
    chrome.tabs.move(message.tabId, { windowId: message.windowId, index: message.index ?? -1 });
    sendResponse({ success: true });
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
});

chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: 'newtab.html' }));
