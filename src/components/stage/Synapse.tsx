'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { glossy } from './blobMaterial';
import { rng } from './rand';
import { StopGroup, usePresence } from './StopGroup';

/** Synapse: scattered memory bits (decisions, bugs, handoffs) condensing around one task packet. */
function Bits({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const spin = useRef<THREE.Group>(null!);
  const presence = usePresence();
  const m = useMemo(() => new THREE.Matrix4(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const bits = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: count }, () => {
      const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
      return { dir, near: 0.85 + r() * 0.6, far: 2.6 + r() * 2.4, size: 0.05 + r() * 0.1, dark: r() < 0.3 };
    });
  }, [count]);
  useLayoutEffect(() => {
    const w = new THREE.Color('#F0F0EC'), g = new THREE.Color('#2A2B30');
    bits.forEach((b, i) => mesh.current.setColorAt(i, b.dark ? g : w));
    mesh.current.instanceColor!.needsUpdate = true;
  }, [bits]);
  useFrame((_, dt) => {
    spin.current.rotation.y += dt * 0.15;
    const e = 1 - Math.pow(1 - presence.current, 3);
    bits.forEach((b, i) => {
      tmp.copy(b.dir).multiplyScalar(b.far + (b.near - b.far) * e);
      m.makeScale(b.size, b.size, b.size).setPosition(tmp);
      mesh.current.setMatrixAt(i, m);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={spin}>
      <mesh><sphereGeometry args={[0.62, 96, 64]} /><meshPhysicalMaterial {...glossy.orange} /></mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} />
      </instancedMesh>
    </group>
  );
}

export function Synapse({ count }: { count: number }) {
  return (
    <StopGroup at={3} width={0.9} pos={[2.7, 0.1, 0]} phonePos={[0, 1.45, 0]} scale={1.15} phoneScale={0.62}>
      <Bits count={count} />
    </StopGroup>
  );
}
