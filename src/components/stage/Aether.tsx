'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { glossy } from './blobMaterial';
import { rng } from './rand';
import { StopGroup, usePresence } from './StopGroup';

function fib(n: number) {
  const g = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
    return new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
  });
}

/** Aether: a dark globe of events; orange cascade arcs draw in as the chapter arrives. */
function Globe({ dots, arcs }: { dots: number; arcs: number }) {
  const spin = useRef<THREE.Group>(null!);
  const dotMesh = useRef<THREE.InstancedMesh>(null!);
  const presence = usePresence();
  const R = 1.9;
  const points = useMemo(() => fib(dots), [dots]);
  const arcGeos = useMemo(() => {
    const r = rng(1822);
    return Array.from({ length: arcs }, (_, k) => {
      const a = points[Math.floor(r() * points.length)];
      const b = a.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.8)).normalize();
      const pts = Array.from({ length: 21 }, (_, i) => {
        const t = i / 20;
        return a.clone().lerp(b, t).normalize().multiplyScalar(R * (1 + 0.16 * Math.sin(Math.PI * t)));
      });
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.018, 8, false);
      return { geo, len: geo.index!.count, delay: (k / arcs) * 0.5, end: b.clone().multiplyScalar(R) };
    });
  }, [arcs, points]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    points.forEach((p, i) => { m.makeScale(0.022, 0.022, 0.022).setPosition(p.clone().multiplyScalar(R)); dotMesh.current.setMatrixAt(i, m); });
    dotMesh.current.instanceMatrix.needsUpdate = true;
  }, [points]);
  const ends = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    spin.current.rotation.y += dt * 0.08;
    const p = presence.current;
    arcGeos.forEach((a, i) => {
      const k = THREE.MathUtils.clamp((p - a.delay) / 0.45, 0, 1);
      a.geo.setDrawRange(0, Math.floor(a.len * k));
      ends.current.children[i].scale.setScalar(k >= 1 ? 1 : 0.001);
    });
  });
  return (
    <group rotation={[0.35, -0.6, 0.1]}>
      <group ref={spin}>
        <mesh><sphereGeometry args={[R * 0.97, 128, 96]} /><meshPhysicalMaterial {...glossy.graphite} /></mesh>
        <instancedMesh ref={dotMesh} args={[undefined, undefined, dots]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshPhysicalMaterial {...glossy.porcelain} />
        </instancedMesh>
        {arcGeos.map((a, i) => (
          <mesh key={i} geometry={a.geo}><meshPhysicalMaterial {...glossy.orange} /></mesh>
        ))}
        <group ref={ends}>
          {arcGeos.map((a, i) => (
            <mesh key={i} position={a.end}><sphereGeometry args={[0.055, 20, 14]} /><meshPhysicalMaterial {...glossy.orange} /></mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

export function Aether({ dots, arcs }: { dots: number; arcs: number }) {
  return (
    <StopGroup at={4} width={0.9} pos={[2.75, 0, 0]} phonePos={[0, 1.4, 0]} scale={1} phoneScale={0.55} lean={0.25}>
      <Globe dots={dots} arcs={arcs} />
    </StopGroup>
  );
}
