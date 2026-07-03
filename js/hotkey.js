(() => {
  let hotkey = { alt: true, ctrl: false, shift: false, meta: false, key: '`' };

  chrome.storage.local.get('tabflow_settings', data => {
    const s = data.tabflow_settings;
    if (s?.hotkey) hotkey = s.hotkey;
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.tabflow_settings?.newValue?.hotkey) {
      hotkey = changes.tabflow_settings.newValue.hotkey;
    }
  });

  document.addEventListener('keydown', e => {
    if (!hotkey) return;
    const match =
      e.altKey === !!hotkey.alt &&
      e.ctrlKey === !!hotkey.ctrl &&
      e.shiftKey === !!hotkey.shift &&
      e.metaKey === !!hotkey.meta &&
      e.key.toLowerCase() === hotkey.key.toLowerCase();

    if (match) {
      e.preventDefault();
      e.stopPropagation();
      chrome.runtime.sendMessage({ action: 'triggerSwitcher' });
    }
  }, true);
})();
