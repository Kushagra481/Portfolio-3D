'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { glossy } from './blobMaterial';
import { rng } from './rand';
import { StopGroup, usePresence } from './StopGroup';

/** Dual-view skin lesion model: two halves (two views) closing into one sphere. */
function Fusion() {
  const left = useRef<THREE.Mesh>(null!), right = useRef<THREE.Mesh>(null!);
  const presence = usePresence();
  useFrame((state) => {
    const gap = 0.55 * (1 - presence.current) + 0.06 + 0.04 * Math.sin(state.clock.elapsedTime * 1.2);
    left.current.position.x = -gap; right.current.position.x = gap;
  });
  return (
    <group rotation={[0.2, -0.5, 0.15]}>
      <mesh ref={left}><sphereGeometry args={[0.62, 96, 64, Math.PI, Math.PI]} /><meshPhysicalMaterial {...glossy.porcelain} side={THREE.DoubleSide} /></mesh>
      <mesh ref={right}><sphereGeometry args={[0.62, 96, 64, 0, Math.PI]} /><meshPhysicalMaterial {...glossy.graphite} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

/** Multimodal moderation: an image stream and a text stream of beads crossing into one gate. */
function Gate() {
  const beads = useRef<THREE.InstancedMesh>(null!);
  const N = 36;
  const m = useMemo(() => new THREE.Matrix4(), []);
  const curves = useMemo(() => [
    new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.6, 0.9, 0), new THREE.Vector3(-0.6, 0.7, 0.3), new THREE.Vector3(0.45, 0, 0)),
    new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.6, -0.9, 0), new THREE.Vector3(-0.6, -0.7, -0.3), new THREE.Vector3(0.45, 0, 0)),
  ], []);
  useLayoutEffect(() => {
    const w = new THREE.Color('#F0F0EC'), g = new THREE.Color('#3A3B41');
    for (let i = 0; i < N; i++) beads.current.setColorAt(i, i % 2 ? w : g);
    beads.current.instanceColor!.needsUpdate = true;
  }, []);
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.18;
    for (let i = 0; i < N; i++) {
      const u = (t + i / N * 2) % 1;
      const p = curves[i % 2].getPoint(u);
      const s = 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.15));
      m.makeScale(s, s, s).setPosition(p);
      beads.current.setMatrixAt(i, m);
    }
    beads.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh position={[0.55, 0, 0]} rotation={[0, Math.PI / 2.4, 0]}>
        <torusGeometry args={[0.42, 0.075, 32, 96]} />
        <meshPhysicalMaterial {...glossy.orange} />
      </mesh>
      <instancedMesh ref={beads} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial roughness={0.3} clearcoat={1} />
      </instancedMesh>
    </group>
  );
}

/** Android bug prediction: a module graph where a few faulty modules surface in orange. */
function ModuleGraph() {
  const faulty = useRef<THREE.Group>(null!);
  const presence = usePresence();
  const { nodes, lines, bad } = useMemo(() => {
    const r = rng(14);
    const nodes = Array.from({ length: 16 }, () => new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.7));
    const seg: number[] = [];
    nodes.forEach((a, i) => {
      nodes.map((b, j) => ({ j, d: a.distanceTo(b) })).filter((x) => x.j > i).sort((x, y) => x.d - y.d).slice(0, 2)
        .forEach(({ j }) => seg.push(...a.toArray(), ...nodes[j].toArray()));
    });
    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    return { nodes, lines, bad: new Set([3, 9, 12]) };
  }, []);
  useFrame((state) => {
    const k = Math.max(0, presence.current - 0.5) * 2;
    faulty.current.children.forEach((c, i) => c.scale.setScalar(0.11 * k * (1 + 0.12 * Math.sin(state.clock.elapsedTime * 3 + i))));
  });
  return (
    <group rotation={[0.3, 0.4, 0]}>
      <lineSegments geometry={lines}><lineBasicMaterial color="#55575E" /></lineSegments>
      {nodes.map((n, i) => !bad.has(i) && (
        <mesh key={i} position={n}><sphereGeometry args={[0.075, 24, 16]} /><meshPhysicalMaterial {...glossy.porcelain} /></mesh>
      ))}
      <group ref={faulty}>
        {nodes.map((n, i) => bad.has(i) && (
          <mesh key={i} position={n}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial {...glossy.orange} /></mesh>
        ))}
      </group>
    </group>
  );
}

export function Experience() {
  return (
    <StopGroup at={2} width={0.8} pos={[3.0, -0.1, 0]} phonePos={[0, 1.45, 0]} scale={0.82} phoneScale={0.42} lean={0.3}>
      <group position={[-0.4, 1.95, 0]}><Fusion /></group>
      <group position={[0.1, 0.05, 0]}><Gate /></group>
      <group position={[-0.2, -1.95, 0]}><ModuleGraph /></group>
    </StopGroup>
  );
}
