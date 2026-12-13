// 星のワープ(Three.js)
// GLSL は shaders/star-warp.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 星の配置も動きもフラグメントシェーダーの中にあるので、ここでは uTime と uWarp を入れるだけ。
import * as THREE from "three";
import source from "../../../shaders/star-warp.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 星の数(GLSL のループ回数と一致させる) */
export const STAR_COUNT = 72;
/** ループ秒数。1 ループで星は 2 周し、頭と尻の絵が一致する */
export const STAR_WARP_LOOP = 6;

export function createStarWarpMaterial(
  opts: {
    star?: THREE.ColorRepresentation;
    /** 板の縦横比(幅 / 高さ)。筋の太さが方向で歪まないように渡す */
    aspect?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uWarp: { value: 1 },
      uLoop: { value: STAR_WARP_LOOP },
      uCycles: { value: 2 },
      uExposure: { value: 0.18 },
      uStarSize: { value: 0.011 },
      uGlow: { value: 2.2 },
      uAspect: { value: opts.aspect ?? 3.4 / 2.1 },
      uStarColor: { value: new THREE.Color(opts.star ?? "#cfe0ff") },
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
