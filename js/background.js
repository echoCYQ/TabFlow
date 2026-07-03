let switcherWindowId = null;
const tabThumbnails = {};

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url && tab.url.startsWith('http')) {
      await new Promise(r => setTimeout(r, 300));
      const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 50 });
      tabThumbnails[activeInfo.tabId] = dataUrl;
    }
  } catch(e) {}
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.status === 'complete') {
    try {
      const tab = await chrome.tabs.get(tabId);
      if (tab.active && tab.url && tab.url.startsWith('http')) {
        await new Promise(r => setTimeout(r, 500));
        const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 50 });
        tabThumbnails[tabId] = dataUrl;
      }
    } catch(e) {}
  }
});

chrome.tabs.onRemoved.addListener((tabId) => { delete tabThumbnails[tabId]; });

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-switch') {
    if (switcherWindowId !== null) {
      try { await chrome.windows.remove(switcherWindowId); } catch(e){}
      switcherWindowId = null;
      return;
    }

    const currentWindow = await chrome.windows.getCurrent();
    const sw = Math.round(currentWindow.width * 0.7);
    const sh = Math.round(currentWindow.height * 0.65);
    const w = Math.min(Math.max(sw, 700), 1050);
    const h = Math.min(Math.max(sh, 400), 620);
    const left = Math.round(currentWindow.left + (currentWindow.width - w) / 2);
    const top = Math.round(currentWindow.top + (currentWindow.height - h) / 2);

    const win = await chrome.windows.create({
      url: 'switcher.html', type: 'popup',
      width: w, height: h, left, top
    });
    switcherWindowId = win.id;
  }
});

chrome.windows.onRemoved.addListener((windowId) => {
  if (windowId === switcherWindowId) switcherWindowId = null;
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'switchToTab') {
    chrome.tabs.update(message.tabId, { active: true });
    chrome.windows.update(message.windowId, { focused: true });
    if (switcherWindowId !== null) {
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
    if (switcherWindowId !== null) {
      chrome.windows.remove(switcherWindowId).catch(() => {});
      switcherWindowId = null;
    }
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
  if (message.action === 'createNewTab') {
    chrome.tabs.create({ url: message.url || 'chrome://newtab' });
    sendResponse({ success: true });
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'newtab.html' });
});
