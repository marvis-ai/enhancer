import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { HackerNewsApp } from './Application';
import { sectionFromLocation, supportsFeed } from './routes';
import { initializeFeed, readAccount } from '../../assets/scripts/hn';
import { readPreferences } from '@/lib/extension/preferences';
import { useHNStore } from './store/hn';

class NativeFallback extends Component<{ children: ReactNode; restore: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error('Enhancer could not render:', error); this.props.restore(); }
  render() { return this.state.failed ? null : this.props.children; }
}

async function mountApp() {
  if (!supportsFeed(location.pathname) || document.getElementById('enhancer-ai-root')) return;
  const preferences = await readPreferences();
  if (!preferences.enabled) return;
  const original = document.querySelector<HTMLElement>('body > center');
  if (!original) return;
  const section = sectionFromLocation(location);
  const initial = initializeFeed(section, document, location.href);
  const data = 'stories' in initial ? initial.stories : initial.comments;
  // An unexpected native page or changed markup should remain readable.
  if (!data.length) return;
  useHNStore.getState().setCurrentSection(section);
  useHNStore.getState().initializeSection(section, data, initial.hasMore);

  const host = document.createElement('div');
  host.id = 'enhancer-ai-root';
  host.style.display = 'block';
  const shadow = host.attachShadow({ mode: 'closed' });
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = chrome.runtime.getURL('assets/hn-ui.css');
  const mount = document.createElement('div');
  shadow.append(css, mount);
  mount.hidden = true;
  const margin = document.body.style.margin;
  const wasHidden = original.hidden;
  const display = original.style.display;
  const restore = () => {
    original.hidden = wasHidden;
    original.style.display = display;
    document.body.style.margin = margin;
    host.remove();
  };
  const account = readAccount(document);
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('Stylesheet timed out')), 8000);
      css.onload = () => { clearTimeout(timeout); resolve(); };
      css.onerror = () => { clearTimeout(timeout); reject(new Error('Stylesheet failed')); };
      document.body.append(host);
    });
    const root = createRoot(mount);
    root.render(<StrictMode><NativeFallback restore={restore}>
      <HackerNewsApp initialPreferences={preferences} account={account} onReady={() => {
        if (!host.isConnected) return;
        original.hidden = true;
        original.style.display = 'none';
        document.body.style.margin = '0';
        mount.hidden = false;
      }} />
    </NativeFallback></StrictMode>);
  } catch (error) { restore(); throw error; }
}

const start = () => void mountApp().catch(error => console.error('Enhancer startup failed:', error));
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
