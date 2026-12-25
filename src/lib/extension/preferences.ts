export interface Preferences {
  enabled: boolean;
  fontSize: 'small' | 'medium' | 'large';
  compact: boolean;
  theme: 'system' | 'light' | 'dark';
}

export const defaultPreferences: Preferences = {
  enabled: true, fontSize: 'medium', compact: false, theme: 'system',
};

const prefix = 'hn:preference:';

export function decodePreferences(values: Record<string, unknown>): Preferences {
  const font = values[prefix + 'fontSize'];
  const theme = values[prefix + 'theme'];
  const enabled = values[prefix + 'enabled'];
  const compact = values[prefix + 'compact'];
  return {
    enabled: typeof enabled === 'boolean' ? enabled : defaultPreferences.enabled,
    compact: typeof compact === 'boolean' ? compact : defaultPreferences.compact,
    fontSize: font === 'small' || font === 'large' ? font : 'medium',
    theme: theme === 'light' || theme === 'dark' ? theme : 'system',
  };
}

export async function readPreferences(): Promise<Preferences> {
  return decodePreferences(await chrome.storage.local.get(Object.keys(defaultPreferences).map(key => prefix + key)));
}

export async function writePreference<K extends keyof Preferences>(key: K, value: Preferences[K]) {
  await chrome.storage.local.set({ [prefix + key]: value });
}
