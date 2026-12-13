// worley-cracks(Three.js)
// GLSL は shaders/worley-cracks.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/worley-cracks.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWorleyCracksMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uCellScale: { value: 3 },
      uCrackWidth: { value: 0.08 },
      uOn: { value: 1 },
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#b8a88e") },
      uCrackColor: { value: new THREE.Color("#ff8a3c") },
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
