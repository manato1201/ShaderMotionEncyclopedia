// 魂の炎(Three.js)
// GLSL は shaders/soul-flame.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uOn を 0 にすると比較の off(ろうそくの小さな炎)になる。
import * as THREE from "three";
import source from "../../../shaders/soul-flame.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const SOUL_LOOP = 4;

export function createSoulFlameMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: SOUL_LOOP },
      uOn: { value: 1 },
      uIntensity: { value: 1 },
      uColorA: { value: new THREE.Color("#dff6ff") },
      uColorB: { value: new THREE.Color("#2a7bff") },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.01, 0.012, 0.016) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
