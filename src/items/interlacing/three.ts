// インターレース(Three.js)
// GLSL は shaders/interlacing.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// テレビの画面の板に貼る。uOn を 0 にするとプログレッシブ表示になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/interlacing.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。フィールド切り替え回数(120 回)は整数なので頭と尻が一致する */
export const INTERLACE_LOOP = 4;

/** 時刻 t のフィールド番号(0 = 偶数行、1 = 奇数行)。HUD の実値用 */
export function interlaceField(t: number): number {
  const lt = ((t % INTERLACE_LOOP) + INTERLACE_LOOP) % INTERLACE_LOOP;
  return Math.floor((lt / INTERLACE_LOOP) * INTERLACE_LOOP * 30) % 2;
}

export function createInterlacingMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: INTERLACE_LOOP },
      uOn: { value: 1 },
      uScanLines: { value: 160 },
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
