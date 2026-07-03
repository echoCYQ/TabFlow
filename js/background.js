let switcherWindowId = null;

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-switch') {
    if (switcherWindowId !== null) {
      try {
        await chrome.windows.remove(switcherWindowId);
      } catch (e) {}
      switcherWindowId = null;
      return;
    }

    const currentWindow = await chrome.windows.getCurrent();
    const w = 1100;
    const h = 700;
    const left = Math.round(currentWindow.left + (currentWindow.width - w) / 2);
    const top = Math.round(currentWindow.top + (currentWindow.height - h) / 2);

    const win = await chrome.windows.create({
      url: 'switcher.html',
      type: 'popup',
      width: w,
      height: h,
      left: left,
      top: top
    });
    switcherWindowId = win.id;
  }
});

chrome.windows.onRemoved.addListener((windowId) => {
  if (windowId === switcherWindowId) {
    switcherWindowId = null;
  }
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
      const filtered = tabs.filter(t => {
        if (switcherWindowId !== null && t.windowId === switcherWindowId) return false;
        return true;
      });
      sendResponse({ tabs: filtered });
    });
    return true;
  }
  if (message.action === 'getAllWindows') {
    chrome.windows.getAll({ populate: true }).then(windows => {
      const filtered = windows
        .filter(w => w.id !== switcherWindowId)
        .map(w => ({
          ...w,
          tabs: w.tabs.filter(t => !(switcherWindowId !== null && t.windowId === switcherWindowId))
        }));
      sendResponse({ windows: filtered });
    });
    return true;
  }
  if (message.action === 'createNewTab') {
    chrome.tabs.create({ url: message.url || 'chrome://newtab' });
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

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'newtab.html' });
});
