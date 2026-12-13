'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const Stage = dynamic(() => import('./stage/Stage'), { ssr: false });

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Mounts the 3D stage after first paint (text is the LCP). Reduced motion or no WebGL: per-chapter still frames instead of a canvas. */
export function StageLoader() {
  const [mode, setMode] = useState<'pending' | 'live' | 'still'>('pending');
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !webglAvailable()) { document.documentElement.classList.add('still-mode'); setMode('still'); return; }
    const go = () => setMode('live');
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(go, { timeout: 1200 }); else setTimeout(go, 300);
  }, []);
  if (mode === 'live') return <Stage />;
  return null;
}
