// 立ちのぼる煙(Three.js)
// GLSL は shaders/smoke-rise.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 板(PlaneGeometry 1.6 × 2.2)に貼り、uTime を進めるだけで煙が立ちのぼる。8 秒で 1 周する。
import * as THREE from "three";
import source from "../../../shaders/smoke-rise.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数(項目の loop と同じ) */
export const SMOKE_LOOP = 8;
/** 煙の塊の数(GLSL のループ回数と同じ) */
export const SMOKE_PUFFS = 24;

export function createSmokeMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    ember?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 板を裏から見ても煙が見える
    transparent: true,
    depthWrite: false, // 透明な煙は深度を書かない(後ろの物が透けて見える)
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: SMOKE_LOOP },
      uAnimate: { value: 1 },
      uDensity: { value: 0.55 },
      uSway: { value: 0.08 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#cfd4da") },
      uEmberColor: { value: new THREE.Color(opts.ember ?? "#ffb056") },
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
