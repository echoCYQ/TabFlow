const FAVICON_CACHE = {};

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-switch') {
    const tabs = await chrome.tabs.query({});
    const windows = await chrome.windows.getAll({ populate: true });
    const currentTab = (await chrome.tabs.query({ active: true, currentWindow: true }))[0];

    const tabData = tabs.map(tab => ({
      id: tab.id,
      windowId: tab.windowId,
      title: tab.title,
      url: tab.url,
      favIconUrl: tab.favIconUrl || '',
      active: tab.active,
      index: tab.index,
      pinned: tab.pinned
    }));

    const windowData = windows.map(win => ({
      id: win.id,
      focused: win.focused,
      type: win.type,
      tabs: win.tabs.map(t => ({
        id: t.id,
        title: t.title,
        url: t.url,
        favIconUrl: t.favIconUrl || '',
        active: t.active
      }))
    }));

    if (currentTab) {
      chrome.tabs.sendMessage(currentTab.id, {
        action: 'toggleOverlay',
        tabs: tabData,
        windows: windowData,
        currentTabId: currentTab.id
      }).catch(() => {});
    }
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'switchToTab') {
    chrome.tabs.update(message.tabId, { active: true });
    chrome.windows.update(message.windowId, { focused: true });
    sendResponse({ success: true });
  }
  if (message.action === 'closeTab') {
    chrome.tabs.remove(message.tabId);
    sendResponse({ success: true });
  }
  if (message.action === 'getAllTabs') {
    chrome.tabs.query({}).then(tabs => {
      sendResponse({ tabs });
    });
    return true;
  }
  if (message.action === 'getAllWindows') {
    chrome.windows.getAll({ populate: true }).then(windows => {
      sendResponse({ windows });
    });
    return true;
  }
  if (message.action === 'createNewTab') {
    chrome.tabs.create({ url: message.url || 'chrome://newtab' });
    sendResponse({ success: true });
  }
  if (message.action === 'moveTabToWindow') {
    chrome.tabs.move(message.tabId, { windowId: message.windowId, index: -1 });
    sendResponse({ success: true });
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'newtab.html' });
});
