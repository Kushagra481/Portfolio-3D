import * as THREE from 'three';
import { simplex3 } from './noise.glsl';

export type BlobUniforms = { uTime: { value: number }; uAmp: { value: number }; uFreq: { value: number }; uDetail: { value: number } };

/**
 * Physical material whose sphere geometry is displaced by animated simplex noise on the GPU.
 * Normals are rebuilt from two neighbouring displaced samples so lighting follows the surface.
 */
export function makeBlobMaterial(params: THREE.MeshPhysicalMaterialParameters, init: { amp: number; freq: number; detail?: number }) {
  const uniforms: BlobUniforms = {
    uTime: { value: 0 }, uAmp: { value: init.amp }, uFreq: { value: init.freq }, uDetail: { value: init.detail ?? 0.18 },
  };
  const material = new THREE.MeshPhysicalMaterial(params);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uTime; uniform float uAmp; uniform float uFreq; uniform float uDetail;
${simplex3}
float disp(vec3 p){ vec3 q = p * uFreq; return uAmp * (snoise(q + vec3(uTime*0.12, uTime*0.09, 0.0)) + uDetail * snoise(q*2.1 - uTime*0.1)); }
vec3 displaced(vec3 p){ return p + normalize(p) * disp(p); }`)
      .replace('#include <beginnormal_vertex>', `
vec3 n0 = normalize(normal);
vec3 t0 = normalize(cross(n0, abs(n0.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
vec3 b0 = normalize(cross(n0, t0));
float eps = 0.008;
vec3 pA = displaced(position);
vec3 pB = displaced(position + t0 * eps);
vec3 pC = displaced(position + b0 * eps);
vec3 objectNormal = normalize(cross(pB - pA, pC - pA));
#ifdef USE_TANGENT
vec3 objectTangent = vec3(tangent.xyz);
#endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = pA;');
  };
  return { material, uniforms };
}

export const glossy = {
  ink: { color: '#15161A', roughness: 0.36, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.07 },
  porcelain: { color: '#F0F0EC', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 },
  orange: { color: '#FF6A3D', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 },
  graphite: { color: '#24252A', roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 },
} satisfies Record<string, THREE.MeshPhysicalMaterialParameters>;
