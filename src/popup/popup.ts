type ShortcutOption = 
  | 'cmd+s' | 'cmd+d' | 'cmd+e' | 'cmd+r'
  | 'ctrl+s' | 'ctrl+d' | 'ctrl+e' | 'ctrl+r';

const SHORTCUT_OPTIONS: ShortcutOption[] = [
  'cmd+s',
  'cmd+e',
  'cmd+r',
  'ctrl+s',
  'ctrl+e',
  'ctrl+r',
];

function formatShortcut(shortcut: ShortcutOption): string {
  return shortcut.replace('cmd', 'Cmd').replace('ctrl', 'Ctrl').replace('+', ' + ').toUpperCase();
}

function getDefaultShortcut(): ShortcutOption {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  return isMac ? 'cmd+s' : 'ctrl+s';
}

function initPopup(): void {
  const logoImg = document.getElementById('logo-img') as HTMLImageElement;
  if (logoImg) {
    logoImg.src = chrome.runtime.getURL('icon128.png');
  }

  const select = document.getElementById('shortcut') as HTMLSelectElement;
  if (!select) {
    return;
  }

  // Populate dropdown
  SHORTCUT_OPTIONS.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option;
    optionElement.textContent = formatShortcut(option);
    select.appendChild(optionElement);
  });

  // Load saved preference or use default
  chrome.storage.sync.get(['shortcut'], (result) => {
    const savedShortcut = result.shortcut as ShortcutOption | undefined;
    select.value = savedShortcut || getDefaultShortcut();
  });

  // Save on change
  select.addEventListener('change', () => {
    const selectedShortcut = select.value as ShortcutOption;
    chrome.storage.sync.set({ shortcut: selectedShortcut });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPopup);
} else {
  initPopup();
}
