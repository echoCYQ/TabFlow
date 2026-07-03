let switcherWindowId = null;
const tabThumbnails = {};

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-switch') {
    if (switcherWindowId !== null) {
      try { await chrome.windows.remove(switcherWindowId); } catch(e){}
      switcherWindowId = null;
      return;
    }

    await captureThumbnails();

    const currentWindow = await chrome.windows.getCurrent();
    const w = 1200, h = 780;
    const left = Math.round(currentWindow.left + (currentWindow.width - w) / 2);
    const top = Math.round(currentWindow.top + (currentWindow.height - h) / 2);

    const win = await chrome.windows.create({
      url: 'switcher.html', type: 'popup',
      width: w, height: h, left, top
    });
    switcherWindowId = win.id;
  }
});

async function captureThumbnails() {
  const windows = await chrome.windows.getAll({ populate: true });
  for (const win of windows) {
    if (win.type !== 'normal') continue;
    const activeTab = win.tabs.find(t => t.active);
    if (!activeTab) continue;
    try {
      await chrome.windows.update(win.id, { focused: true });
      await new Promise(r => setTimeout(r, 150));
      const dataUrl = await chrome.tabs.captureVisibleTab(win.id, { format: 'jpeg', quality: 60 });
      tabThumbnails[activeTab.id] = dataUrl;
    } catch(e) {}
  }
}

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
    sendResponse({ thumbnails: tabThumbnails });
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
