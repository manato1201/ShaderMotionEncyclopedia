// wood-rings(Three.js)
// GLSL は shaders/wood-rings.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/wood-rings.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWoodRingsMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uRingFreq: { value: 55 },
      uWarp: { value: 0.12 },
      uNoiseScale: { value: 2.6 },
      uOn: { value: 1 },
      uTime: { value: 0 },
      uLightWood: { value: new THREE.Color("#c99a5e") },
      uDarkWood: { value: new THREE.Color("#7a4a22") },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
