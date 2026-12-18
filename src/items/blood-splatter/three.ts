// 血しぶき(Three.js)
// GLSL は shaders/blood-splatter.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 壁の板(3.0 × 1.9)に貼る。uOn を 0 にするときれいな壁になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/blood-splatter.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数(項目の loop と同じ) */
export const BLOOD_LOOP = 5;

export function createBloodSplatterMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 5 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      // 光と霧(舞台に合わせて差し替える)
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
