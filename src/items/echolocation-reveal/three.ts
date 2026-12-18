// エコロケーション(Three.js)
// GLSL タブのソースをそのまま ShaderMaterial に渡す。光と霧の uniform は
// 舞台と共有する(bind)ので、ラボで光を回しても陰影が付いてくる。
import * as THREE from "three";
import source from "../../../shaders/echolocation-reveal.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const LOOP = 6;

export function createMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uSource: { value: new THREE.Vector3(-0.4, 1.62, 0.6) },
      uBaseColor: { value: new THREE.Color(0.62, 0.66, 0.72) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.35, 0.42, 0.52) },
      uGroundColor: { value: new THREE.Color(0.05, 0.045, 0.04) },
      uFogColor: { value: new THREE.Color(0.004, 0.005, 0.007) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
