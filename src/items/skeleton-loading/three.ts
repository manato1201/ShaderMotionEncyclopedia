// スケルトンローディング(Three.js)
// 読み込み中、内容の形をした灰色の骨組み(スケルトン)を先に見せ、
// 光の帯(シマー)が左から右へ流れて「読み込み中」を伝える。
// 読み込みが終わると本物の内容に切り替わる。比較用の off は、回る輪だけの表示。
import * as THREE from "three";
import source from "../../../shaders/skeleton-loading.glsl?raw";
import { splitStages } from "../../kit/glsl";
import { clamp, smoothstep } from "../../kit/math";

export const LOOP = 6;

export type SkeletonState = {
  /** 表示状態 */
  mode: "スケルトン表示" | "内容へ切り替え" | "内容表示" | "スケルトンへ戻る";
  /** 内容の不透明度 0..1 */
  contentAlpha: number;
  /** シマーの帯の位置 0..1 */
  sweep: number;
  /** 読み込みの進み具合 0..1 */
  progress: number;
};

/** 時刻 t の状態。0–3.6s スケルトン、3.6–4.1s 切り替え、4.1–5.4s 内容、5.4–6s 戻る */
export function skeletonState(t: number): SkeletonState {
  const x = ((t % LOOP) + LOOP) % LOOP;
  const sweep = (x % 1.2) / 1.2;
  if (x < 3.6) return { mode: "スケルトン表示", contentAlpha: 0, sweep, progress: x / 3.6 };
  if (x < 4.1) return { mode: "内容へ切り替え", contentAlpha: smoothstep(3.6, 4.1, x), sweep, progress: 1 };
  if (x < 5.4) return { mode: "内容表示", contentAlpha: 1, sweep, progress: 1 };
  return { mode: "スケルトンへ戻る", contentAlpha: 1 - smoothstep(5.4, 6.0, x), sweep, progress: clamp((6.0 - x) / 0.6, 0, 1) };
}

/** スケルトンのバーの素材。uTime に応じて光の帯が流れる(1.2 秒/周) */
export function createSkeletonMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uAlpha: { value: 1 },
      uBase: { value: new THREE.Color("#3a4149") },
      uShine: { value: new THREE.Color("#8d99a8") },
    },
  });
}
