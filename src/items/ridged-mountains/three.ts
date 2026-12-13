// ridged-mountains(Three.js)
// GLSL は shaders/ridged-mountains.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/ridged-mountains.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createRidgedMountainsMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uOn: { value: 1 },
      uHeight: { value: 0.85 },
      uScale: { value: 1.6 },
      uTime: { value: 0 },
      uLowColor: { value: new THREE.Color("#2c4a44") },
      uMidColor: { value: new THREE.Color("#8d939b") },
      uHighColor: { value: new THREE.Color("#eef2f4") },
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
