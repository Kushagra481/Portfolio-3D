'use client';

import { createContext, useContext, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import { scrollState } from '@/lib/progress';
import { damp, presence } from './util';

type Vec3 = [number, number, number];
type StopProps = {
  at: number | number[];
  width?: number;
  pos: Vec3;
  phonePos: Vec3;
  scale?: number;
  phoneScale?: number;
  lean?: number;
  children: React.ReactNode;
};

/** Live presence (0..1) of the enclosing stop, read inside useFrame by child objects. */
const PresenceContext = createContext<{ current: number }>({ current: 0 });
export const usePresence = () => useContext(PresenceContext);

/**
 * Places one chapter's object: fades it in around its scroll stop (scale + rise), parks it when away,
 * and leans it toward the pointer. Children are skipped entirely when the stop is far away.
 */
export function StopGroup({ at, width = 0.8, pos, phonePos, scale = 1, phoneScale = 0.55, lean = 0.35, children }: StopProps) {
  const g = useRef<THREE.Group>(null!);
  const p = useRef({ current: 0 }).current;
  const phone = useThree((s) => s.size.width < 760);
  const stops = Array.isArray(at) ? at : [at];

  useFrame((_, dt) => {
    const s = scrollState.chapter;
    p.current = Math.max(...stops.map((a) => presence(s, a, phone ? width * 0.75 : width)));
    const grp = g.current;
    grp.visible = p.current > 0.002;
    if (!grp.visible) return;
    const [x, y, z] = phone ? phonePos : pos;
    const nearest = stops.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
    const dir = s < nearest ? -1 : 1; // arrive from below, leave upward: reversible with scroll
    const away = 1 - p.current;
    grp.position.set(
      x + scrollState.pointerX * 0.2,
      damp(grp.position.y, y + scrollState.pointerY * 0.14 + dir * away * (phone ? 1.2 : 2.6), 6, dt),
      z,
    );
    grp.rotation.y = damp(grp.rotation.y, scrollState.pointerX * lean, 3, dt);
    grp.rotation.x = damp(grp.rotation.x, -scrollState.pointerY * lean * 0.6, 3, dt);
    grp.scale.setScalar((phone ? phoneScale : scale) * (0.6 + 0.4 * p.current));
  });

  return (
    <group ref={g} visible={false}>
      <PresenceContext.Provider value={p}>{children}</PresenceContext.Provider>
    </group>
  );
}
