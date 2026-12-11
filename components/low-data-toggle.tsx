'use client';
import { useEffect, useState } from 'react';
import { Icon } from './icon';

const KEY = 'sinta-low-data';
const EVENT = 'sinta:low-data-changed';

export function LowDataToggle() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const sync = () => setEnabled(document.documentElement.dataset.mode === 'low');
    const onStorage = (event: StorageEvent) => {
      if (event.key !== KEY && event.key !== null) return;
      document.documentElement.dataset.mode = event.newValue === 'true' ? 'low' : 'full';
      sync();
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', onStorage); };
  }, []);
  function toggle() {
    const value = document.documentElement.dataset.mode !== 'low';
    document.documentElement.dataset.mode = value ? 'low' : 'full';
    try { localStorage.setItem(KEY, String(value)); } catch { /* Keep the in-memory preference. */ }
    setEnabled(value);
    window.dispatchEvent(new Event(EVENT));
  }
  return <button type="button" className={`data-toggle ${enabled ? 'data-toggle--on' : ''}`} aria-pressed={enabled} aria-label={`Low-data mode ${enabled ? 'on' : 'off'}. Toggle scenic images`} onClick={toggle} title="Show simple color artwork instead of images to save data"><Icon name="leaf" size={16}/><span>Low-data <span className="data-toggle__mode">{enabled ? 'on' : 'off'}</span></span><span className="data-toggle__switch" aria-hidden="true"/></button>;
}
