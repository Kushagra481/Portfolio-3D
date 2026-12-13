'use client';

import { useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '@/lib/progress';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { HeroBlob } from './HeroBlob';
import { AmariCloud } from './AmariCloud';
import { OpenSource } from './OpenSource';
import { Experience } from './Experience';
import { Synapse } from './Synapse';
import { Aether } from './Aether';
import { ACCENT } from './util';

/** Pause rendering when the tab is hidden. */
function PauseWhenHidden() {
  const set = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const on = () => set(document.hidden ? 'never' : 'always');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, [set]);
  return null;
}

/** Mounts a chapter's object once the visitor gets within reach of it, then keeps it (no recompile on the way back). */
function Near({ at, children }: { at: number[]; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  useFrame(() => {
    if (!on && at.some((a) => Math.abs(scrollState.chapter - a) < 1.6)) setOn(true);
  });
  return on ? <>{children}</> : null;
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.2} position={[0, 5, -2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
      <Lightformer form="rect" intensity={1.4} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="rect" intensity={0.9} position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
      <Lightformer form="ring" intensity={0.7} color={ACCENT} position={[-4, -3, -4]} scale={3} />
      <Lightformer form="circle" intensity={1.2} position={[3, 3, 6]} scale={1.5} />
    </Environment>
  );
}

export default function Stage() {
  const [ready, setReady] = useState(false);
  const [phone] = useState(() => window.innerWidth < 760);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 2));
  return (
    <div className={`stage${ready ? ' ready' : ''}`} aria-hidden="true">
      <Canvas
        dpr={dpr}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 32, position: [0, 0, 11], near: 0.1, far: 60 }}
        onCreated={() => requestAnimationFrame(() => setReady(true))}
      >
        <PauseWhenHidden />
        <PerformanceMonitor flipflops={3} onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} onIncline={() => setDpr((d) => Math.min(window.devicePixelRatio || 1, 2, d + 0.25))} />
        <directionalLight position={[5, 4, -3]} intensity={2.2} />
        <directionalLight position={[-4, 2, 6]} intensity={0.8} color="#ffe2d6" />
        <directionalLight position={[-6, -2, -4]} intensity={1.6} color={ACCENT} />
        <Studio />
        <HeroBlob detail={phone ? 144 : 240} />
        <Near at={[1]}><OpenSource detail={phone ? 128 : 224} /></Near>
        <Near at={[2]}><Experience /></Near>
        <Near at={[3]}><Synapse count={phone ? 70 : 120} /></Near>
        <Near at={[4]}><Aether dots={phone ? 500 : 900} arcs={phone ? 12 : 22} /></Near>
        <Near at={[5]}><AmariCloud count={phone ? 800 : 1900} /></Near>
      </Canvas>
    </div>
  );
}
