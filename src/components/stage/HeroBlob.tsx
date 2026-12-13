'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { glossy, makeBlobMaterial } from './blobMaterial';
import { StopGroup } from './StopGroup';

/** Hero and contact: a glossy black form displaced by slow noise, with two satellites. */
export function HeroBlob({ detail }: { detail: number }) {
  const orbit = useRef<THREE.Group>(null!);
  const { material, uniforms } = useMemo(() => makeBlobMaterial(glossy.ink, { amp: 0.34, freq: 0.42 }), []);
  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    orbit.current.rotation.y += dt * 0.18;
    orbit.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
  });
  return (
    <StopGroup at={[0, 7]} pos={[2.45, 0.25, 0]} phonePos={[0.1, 1.3, 0]} scale={0.86} phoneScale={0.5} lean={0.45}>
      <mesh material={material}>
        <sphereGeometry args={[2.0, detail, Math.round(detail * 0.75)]} />
      </mesh>
      <group ref={orbit}>
        <mesh position={[1.25, 1.35, 1.9]}>
          <sphereGeometry args={[0.6, 64, 48]} />
          <meshPhysicalMaterial {...glossy.orange} />
        </mesh>
        <mesh position={[-2.1, 1.7, 1.2]}>
          <sphereGeometry args={[0.26, 48, 32]} />
          <meshPhysicalMaterial {...glossy.porcelain} />
        </mesh>
      </group>
    </StopGroup>
  );
}
