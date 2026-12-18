// 汚れ(Three.js)
// GLSL は shaders/dirt-grime.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// ドラム缶の側面に貼る。uOn を 0 にすると塗りたての面になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/dirt-grime.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数(カメラの揺れの周期。汚れ自体は静止) */
export const DIRT_LOOP = 6;

export function createDirtGrimeMaterial(
  opts: { paint?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: DIRT_LOOP },
      uOn: { value: 1 },
      uGrime: { value: 1.0 },
      uPaint: { value: new THREE.Color(opts.paint ?? "#2e6f8e") },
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
