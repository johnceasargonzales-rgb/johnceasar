'use client';
import { useEffect } from 'react';
import { assetPath } from '@/lib/assetPath';
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register(assetPath('/sw.js'), { scope: assetPath('/') }).catch(() => { /* Offline cache is optional. */ });
  }, []);
  return null;
}
