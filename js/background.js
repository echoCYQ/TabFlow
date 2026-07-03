const tabThumbnails = {};
let switcherOpen = false;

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

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'quick-switch') return;

  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!activeTab) return;

  if (switcherOpen) {
    try {
      await chrome.tabs.sendMessage(activeTab.id, { action: 'hideSwitcher' });
    } catch(e) {}
    try {
      await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: () => {
          const el = document.getElementById('tabflow-switcher-root');
          if (el) el.remove();
        }
      });
    } catch(e) {}
    switcherOpen = false;
    return;
  }

  if (!tabThumbnails[activeTab.id] && activeTab.url?.startsWith('http')) {
    await captureTab(activeTab.id, activeTab.windowId);
  }

  const windows = await chrome.windows.getAll({ populate: true });
  const winData = windows.filter(w => w.type === 'normal').map(w => ({
    id: w.id, focused: w.focused,
    tabs: w.tabs.map(t => ({
      id: t.id, title: t.title, url: t.url,
      favIconUrl: t.favIconUrl || '', active: t.active,
      windowId: t.windowId, index: t.index,
      thumb: tabThumbnails[t.id] || ''
    }))
  }));

  let settings = {};
  try {
    const data = await chrome.storage.local.get('tabflow_settings');
    settings = data.tabflow_settings || {};
  } catch(e) {}

  const switcherData = { windows: winData, settings };

  // 1. Try message (works on our own extension pages like newtab)
  try {
    const resp = await chrome.tabs.sendMessage(activeTab.id, { action: 'showSwitcher', data: switcherData });
    if (resp?.ok) { switcherOpen = true; return; }
  } catch(e) {}

  // 2. Try script injection (works on http/https pages)
  try {
    await chrome.scripting.insertCSS({
      target: { tabId: activeTab.id },
      files: ['css/switcher-inject.css']
    });
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      files: ['js/switcher-inject.js']
    });
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: (data) => {
        window.__tabflowData = data;
        window.dispatchEvent(new CustomEvent('tabflow-open'));
      },
      args: [switcherData]
    });
    switcherOpen = true;
    return;
  } catch(e) {}

  // 3. Fallback: popup window for chrome:// pages
  const cw = await chrome.windows.getCurrent();
  const w = Math.min(Math.max(Math.round(cw.width * 0.65), 650), 960);
  const h = Math.min(Math.max(Math.round(cw.height * 0.6), 380), 560);
  chrome.windows.create({
    url: 'switcher.html', type: 'popup', focused: true,
    width: w, height: h,
    left: Math.round(cw.left + (cw.width - w) / 2),
    top: Math.round(cw.top + (cw.height - h) / 2)
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'switchToTab') {
    switcherOpen = false;
    chrome.tabs.update(message.tabId, { active: true });
    chrome.windows.update(message.windowId, { focused: true });
    sendResponse({ success: true });
  }
  if (message.action === 'closeTab') {
    chrome.tabs.remove(message.tabId);
    sendResponse({ success: true });
  }
  if (message.action === 'closeSwitcher') {
    switcherOpen = false;
    sendResponse({ success: true });
  }
  if (message.action === 'getAllTabs') {
    chrome.tabs.query({}).then(tabs => sendResponse({ tabs }));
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
