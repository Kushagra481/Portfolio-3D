'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { scrollState } from '@/lib/progress';
import { glossy, makeBlobMaterial } from './blobMaterial';
import { rng } from './rand';
import { StopGroup, usePresence } from './StopGroup';

/** deepinv illustration: a porcelain sphere whose high-frequency noise is removed as the regulariser weight rises. */
function DenoiseSphere({ detail }: { detail: number }) {
  const { material, uniforms } = useMemo(() => makeBlobMaterial(glossy.porcelain, { amp: 0.1, freq: 2.6, detail: 0.45 }), []);
  useFrame((_, dt) => {
    uniforms.uTime.value += dt * 0.15;
    const target = 0.12 * Math.pow(1 - scrollState.lambda, 1.5) + 0.003;
    uniforms.uAmp.value += (target - uniforms.uAmp.value) * (1 - Math.exp(-6 * dt));
  });
  return (
    <mesh material={material}>
      <sphereGeometry args={[1.35, detail, Math.round(detail * 0.75)]} />
    </mesh>
  );
}

/** cuOpt illustration: an LP feasible region (convex polytope) and the vertex path a simplex method walks upward. */
function Polytope() {
  const spin = useRef<THREE.Group>(null!);
  const presence = usePresence();
  const { hull, path, len } = useMemo(() => {
    const r = rng(2431);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 16; i++) pts.push(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.75 + r() * 0.35));
    const hull = new ConvexGeometry(pts);
    // Adjacency from the hull's edges, then a greedy climb in y: the objective the path improves.
    const edges = new THREE.EdgesGeometry(hull, 1);
    const a = edges.attributes.position;
    const key = (v: THREE.Vector3) => v.toArray().map((n) => n.toFixed(4)).join(',');
    const verts = new Map<string, THREE.Vector3>();
    const adj = new Map<string, Set<string>>();
    for (let i = 0; i < a.count; i += 2) {
      const u = new THREE.Vector3().fromBufferAttribute(a, i), v = new THREE.Vector3().fromBufferAttribute(a, i + 1);
      const ku = key(u), kv = key(v);
      verts.set(ku, u); verts.set(kv, v);
      if (!adj.has(ku)) adj.set(ku, new Set());
      if (!adj.has(kv)) adj.set(kv, new Set());
      adj.get(ku)!.add(kv); adj.get(kv)!.add(ku);
    }
    let cur = [...verts.keys()].reduce((m, k) => (verts.get(k)!.y < verts.get(m)!.y ? k : m));
    const chain = [verts.get(cur)!];
    for (;;) {
      const next = [...adj.get(cur)!].filter((k) => verts.get(k)!.y > verts.get(cur)!.y + 1e-4)
        .sort((x, y) => verts.get(y)!.y - verts.get(x)!.y)[0];
      if (!next) break;
      cur = next; chain.push(verts.get(cur)!);
    }
    const curve = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < chain.length - 1; i++) curve.add(new THREE.LineCurve3(chain[i].clone().multiplyScalar(1.01), chain[i + 1].clone().multiplyScalar(1.01)));
    const path = new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, 64 * chain.length, 0.038, 10, false);
    return { hull, path, len: path.index!.count };
  }, []);
  useFrame((_, dt) => {
    spin.current.rotation.y += dt * 0.12;
    path.setDrawRange(0, Math.floor(len * Math.min(1, presence.current * 1.1)));
  });
  return (
    <group ref={spin}>
      <mesh geometry={hull}>
        <meshPhysicalMaterial {...glossy.graphite} flatShading />
      </mesh>
      <mesh geometry={path}>
        <meshPhysicalMaterial {...glossy.orange} />
      </mesh>
    </group>
  );
}

export function OpenSource({ detail }: { detail: number }) {
  return (
    <StopGroup at={1} pos={[2.5, 0.2, 0]} phonePos={[0, 1.45, 0]} scale={0.95} phoneScale={0.55}>
      <group position={[-0.2, 0.55, 0]}><DenoiseSphere detail={detail} /></group>
      <group position={[1.05, -1.45, 0.4]} scale={0.8}><Polytope /></group>
    </StopGroup>
  );
}
