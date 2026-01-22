export type ShortcutOption = 
  | 'cmd+s' | 'cmd+d' | 'cmd+e' | 'cmd+r'
  | 'ctrl+s' | 'ctrl+d' | 'ctrl+e' | 'ctrl+r';

export interface ShortcutConfig {
  modifier: 'meta' | 'ctrl';
  key: 's' | 'd' | 'e' | 'r';
}

const KEY_MAP: Record<string, string> = {
  's': 'KeyS',
  'd': 'KeyD',
  'e': 'KeyE',
  'r': 'KeyR',
};

export function parseShortcut(shortcut: ShortcutOption): ShortcutConfig {
  const [modifier, key] = shortcut.split('+') as [string, string];
  return {
    modifier: modifier === 'cmd' ? 'meta' : 'ctrl',
    key: key as 's' | 'd' | 'e' | 'r',
  };
}

export function matchesShortcut(
  event: KeyboardEvent,
  config: ShortcutConfig
): boolean {
  const modifierMatch = config.modifier === 'meta' 
    ? event.metaKey 
    : event.ctrlKey;
  
  const keyMatch = event.code === KEY_MAP[config.key];
  
  return modifierMatch && keyMatch;
}

export function getDefaultShortcut(): ShortcutOption {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  return isMac ? 'cmd+s' : 'ctrl+s';
}

export async function getShortcutPreference(): Promise<ShortcutOption> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['shortcut'], (result) => {
      const saved = result.shortcut as ShortcutOption | undefined;
      resolve(saved || getDefaultShortcut());
    });
  });
}
