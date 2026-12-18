// クロスハッチング(Three.js)
// GLSL は shaders/cross-hatching.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// 静物の各物に貼り、光の向きを動かすと斜線の領域が表面を移動する。uOn を 0 にすると滑らかな陰影。
import * as THREE from "three";
import source from "../../../shaders/cross-hatching.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。光の向きはこの周期で 1 往復する */
export const HATCH_LOOP = 6;

export function createCrossHatchingMaterial(
  opts: { tint?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: HATCH_LOOP },
      uOn: { value: 1 },
      uLineFreq: { value: 90 },
      uTint: { value: new THREE.Color(opts.tint ?? "#c8b490") },
      uPaper: { value: new THREE.Color("#f2ead8") },
      uInk: { value: new THREE.Color("#23202b") },
      uLightDir: { value: new THREE.Vector3(-0.5, 0.7, 0.6).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
