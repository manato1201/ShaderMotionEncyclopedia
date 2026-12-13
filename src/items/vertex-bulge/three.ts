// 膨らみの変形(Three.js)
// 法線方向へ距離の重みで押し出す。uOn で変形なしと比較する。
import * as THREE from "three";
import source from "../../../shaders/vertex-bulge.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createVertexBulgeMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 0.35 },
      uSigma: { value: 0.55 },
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
