'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '@/lib/progress';
import { simplex3 } from './noise.glsl';
import { ACCENT, damp, presence } from './util';

/** The hero form: a glossy black sphere displaced by animated simplex noise, leaning toward the pointer. */
export function HeroBlob({ detail }: { detail: number }) {
  const group = useRef<THREE.Group>(null!);
  const orbit = useRef<THREE.Group>(null!);
  const { size } = useThree();
  const phone = size.width < 760;
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uAmp: { value: 0.34 }, uFreq: { value: 0.42 } }), []);

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: '#15161A', roughness: 0.36, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.07 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
uniform float uTime; uniform float uAmp; uniform float uFreq;
${simplex3}
float disp(vec3 p){ vec3 q = p * uFreq; return uAmp * (snoise(q + vec3(uTime*0.12, uTime*0.09, 0.0)) + 0.18 * snoise(q*2.1 - uTime*0.1)); }
vec3 displaced(vec3 p){ return p + normalize(p) * disp(p); }`)
        .replace('#include <beginnormal_vertex>', `
vec3 n0 = normalize(normal);
vec3 t0 = normalize(cross(n0, abs(n0.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
vec3 b0 = normalize(cross(n0, t0));
float eps = 0.012;
vec3 pA = displaced(position);
vec3 pB = displaced(position + t0 * eps);
vec3 pC = displaced(position + b0 * eps);
vec3 objectNormal = normalize(cross(pB - pA, pC - pA));
#ifdef USE_TANGENT
vec3 objectTangent = vec3(tangent.xyz);
#endif`)
        .replace('#include <begin_vertex>', 'vec3 transformed = pA;');
    };
    return m;
  }, [uniforms]);

  useFrame((state, dt) => {
    const s = scrollState.chapter;
    const p = Math.max(presence(s, 0, 1), presence(s, 7, 1));
    const g = group.current;
    g.visible = p > 0.001;
    if (!g.visible) return;
    uniforms.uTime.value += dt;
    const baseX = phone ? 0.1 : 2.45;
    const baseY = phone ? 1.3 : 0.25;
    const away = 1 - p;
    g.position.x = damp(g.position.x, baseX + scrollState.pointerX * 0.25 + away * 1.5, 4, dt);
    g.position.y = damp(g.position.y, baseY + scrollState.pointerY * 0.18 + away * 3.2, 4, dt);
    g.rotation.y = damp(g.rotation.y, scrollState.pointerX * 0.45, 3, dt);
    g.rotation.x = damp(g.rotation.x, -scrollState.pointerY * 0.3, 3, dt);
    const sc = (phone ? 0.5 : 0.86) * (0.55 + 0.45 * p);
    g.scale.setScalar(sc);
    orbit.current.rotation.y += dt * 0.18;
    orbit.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
  });

  return (
    <group ref={group}>
      <mesh material={material}>
        <sphereGeometry args={[2.0, detail, Math.round(detail * 0.75)]} />
      </mesh>
      <group ref={orbit}>
        <mesh position={[1.25, 1.35, 1.9]}>
          <sphereGeometry args={[0.6, 64, 48]} />
          <meshPhysicalMaterial color={ACCENT} roughness={0.32} clearcoat={1} clearcoatRoughness={0.08} />
        </mesh>
        <mesh position={[-2.1, 1.7, 1.2]}>
          <sphereGeometry args={[0.26, 48, 32]} />
          <meshPhysicalMaterial color="#F2F2EF" roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}
