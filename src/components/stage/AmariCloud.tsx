'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '@/lib/progress';
import { ACCENT, damp, presence } from './util';

type Splat = { target: THREE.Vector3; scatter: THREE.Vector3; quat: THREE.Quaternion; scale: THREE.Vector3; frontier: boolean; seed: number };

function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/**
 * Illustration of a Gaussian-splat map: flat ellipsoids lying on the surfaces of a room corner
 * (floor, two walls, a table and a ball). They converge from noise as the chapter arrives;
 * the orange "frontier" splats at the open edges keep moving, as if still being optimised.
 */
function buildSplats(n: number): Splat[] {
  const r = rng(1981);
  const out: Splat[] = [];
  const up = new THREE.Vector3(0, 0, 1);
  const E = 1.7;
  const add = (p: THREE.Vector3, normal: THREE.Vector3, frontier: boolean) => {
    const quat = new THREE.Quaternion().setFromUnitVectors(up, normal.clone().normalize());
    quat.multiply(new THREE.Quaternion().setFromAxisAngle(up, r() * Math.PI));
    const s = 0.035 + r() * 0.05;
    out.push({
      target: p, quat, frontier, seed: r() * 100,
      scale: new THREE.Vector3(s * (1 + r() * 0.9), s, 0.012 + r() * 0.01),
      scatter: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(1.5 + r() * 2.5),
    });
  };
  for (let i = 0; i < n; i++) {
    const k = r();
    if (k < 0.36) { // floor
      const x = (r() * 2 - 1) * E, z = (r() * 2 - 1) * E;
      add(new THREE.Vector3(x, -1, z), new THREE.Vector3(0, 1, 0), x > E * 0.9 || z > E * 0.9);
    } else if (k < 0.6) { // back wall
      const x = (r() * 2 - 1) * E, y = -1 + r() * 2.3;
      add(new THREE.Vector3(x, y, -E), new THREE.Vector3(0, 0, 1), x > E * 0.9 || y > 1.18);
    } else if (k < 0.8) { // left wall
      const z = (r() * 2 - 1) * E, y = -1 + r() * 2.3;
      add(new THREE.Vector3(-E, y, z), new THREE.Vector3(1, 0, 0), z > E * 0.9 || y > 1.18);
    } else if (k < 0.92) { // table top + legs-ish block
      const x = -0.2 + (r() * 2 - 1) * 0.6, z = -0.4 + (r() * 2 - 1) * 0.45;
      const top = r() < 0.65;
      if (top) add(new THREE.Vector3(x, -0.25, z), new THREE.Vector3(0, 1, 0), false);
      else add(new THREE.Vector3(x, -1 + r() * 0.75, 0.05), new THREE.Vector3(0, 0, 1), false);
    } else { // ball on the table
      const d = new THREE.Vector3(r() - 0.5, Math.abs(r() - 0.2), r() - 0.5).normalize();
      add(new THREE.Vector3(-0.15, 0.08, -0.45).add(d.clone().multiplyScalar(0.32)), d, false);
    }
  }
  return out;
}

export function AmariCloud({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null!);
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const { size } = useThree();
  const phone = size.width < 760;
  const splats = useMemo(() => buildSplats(count), [count]);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }), []);

  useLayoutEffect(() => {
    const white = new THREE.Color('#E9E9E3'), graphite = new THREE.Color('#2A2B30'), acc = new THREE.Color(ACCENT), c = new THREE.Color();
    splats.forEach((sp, i) => {
      if (sp.frontier) c.copy(acc);
      else c.copy(graphite).lerp(white, THREE.MathUtils.clamp((sp.target.y + 1) / 2.4 + (sp.target.x + 1.7) / 6, 0, 1));
      mesh.current.setColorAt(i, c);
    });
    mesh.current.instanceColor!.needsUpdate = true;
  }, [splats]);

  let lastP = -1;
  useFrame((state, dt) => {
    const s = scrollState.chapter;
    const p = presence(s, 5, 0.9);
    const g = group.current;
    g.visible = p > 0.001;
    if (!g.visible) { lastP = -1; return; }
    const t = state.clock.elapsedTime;
    g.position.set(phone ? 0 : 2.55, phone ? 1.45 : 0.05, 0);
    g.rotation.y = damp(g.rotation.y, 0.72 + scrollState.pointerX * 0.25 + (s - 5) * 0.6, 3, dt);
    g.rotation.x = damp(g.rotation.x, 0.32 - scrollState.pointerY * 0.12, 3, dt);
    g.scale.setScalar(phone ? 0.55 : 0.92);
    const e = 1 - Math.pow(1 - p, 3);
    const settled = Math.abs(p - lastP) < 1e-4;
    lastP = p;
    splats.forEach((sp, i) => {
      if (settled && !sp.frontier) return;
      tmp.p.copy(sp.target).addScaledVector(sp.scatter, 1 - e);
      if (sp.frontier) {
        const w = 0.05;
        tmp.p.x += Math.sin(t * 1.3 + sp.seed) * w;
        tmp.p.y += Math.cos(t * 1.1 + sp.seed * 1.7) * w;
        tmp.p.z += Math.sin(t * 0.9 + sp.seed * 0.6) * w;
      }
      tmp.s.copy(sp.scale).multiplyScalar(0.25 + 0.75 * e);
      tmp.m.compose(tmp.p, sp.quat, tmp.s);
      mesh.current.setMatrixAt(i, tmp.m);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshPhysicalMaterial roughness={0.34} clearcoat={0.8} clearcoatRoughness={0.15} />
      </instancedMesh>
    </group>
  );
}
