// 時計ワイプ(針のように掃く)(Three.js)
// 遷移の時刻の決め方は共通: ループ 10s、遷移は 2.0〜4.0s と 7.0〜9.0s の 2.0s ずつ、入れ替えは真ん中の 3.0s / 8.0s。
import * as THREE from "three";

/** ループの長さ(秒)。遷移は 2.0〜4.0s(A→B)と 7.0〜9.0s(B→A)の 2.0s ずつ */
export const LOOP = 10;

export type TransitionState = {
  /** ループ内の時刻 */
  x: number;
  /** 遷移の進行 0..1(遷移の外では 0) */
  p: number;
  /** ease inOutCubic を掛けた進行 */
  pe: number;
  /** 1 = A→B、-1 = B→A、0 = 遷移の外 */
  dir: number;
  /** 今見せる場面が B か(入れ替えは遷移の真ん中) */
  sceneB: boolean;
  /** B の混合比 0..1 */
  mix: number;
  /** 効果の強さの山 sin(πp)(遷移の外では 0) */
  amount: number;
};

const easeInOutCubic = (v: number): number => {
  const c = Math.min(1, Math.max(0, v));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/** 時刻 t の遷移の状態。t だけで決まる */
export function transitionAt(t: number): TransitionState {
  const x = ((t % LOOP) + LOOP) % LOOP;
  let p = 0;
  let dir = 0;
  if (x >= 2 && x < 4) { p = (x - 2) / 2; dir = 1; }
  else if (x >= 7 && x < 9) { p = (x - 7) / 2; dir = -1; }
  const pe = easeInOutCubic(p);
  const sceneB = dir === 1 ? p >= 0.5 : dir === -1 ? p < 0.5 : x >= 4 && x < 7;
  const mix = dir === 1 ? pe : dir === -1 ? 1 - pe : sceneB ? 1 : 0;
  const amount = dir === 0 ? 0 : Math.sin(Math.PI * p);
  return { x, p, pe, dir, sceneB, mix, amount };
}

/**
 * 入ってくる場面に画面座標のマスクを掛ける。
 * 素材を複製し、onBeforeCompile で「マスクの外を discard」と「縁を差し色に寄せる」を注入する。
 * マスクの形は距離の測り方で決まる: 上から時計回りの角度(時計)。
 */
let maskSeq = 0;
export function applyScreenMask(group: THREE.Object3D, accent: THREE.ColorRepresentation) {
  // 場面ごとに別プログラムにする。同じキャッシュキーだと A/B で uniform が混ざり、描画順で絵が変わる
  const cacheKey = `mask-clock-${maskSeq++}`;
  const uniforms = {
    uP: { value: 1 },
    uOn: { value: 0 },
    uInvert: { value: 0 },
    uAspect: { value: 1.6 },
    uAccent: { value: new THREE.Color(accent) },
  };
  group.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = (mesh.material as THREE.Material).clone() as THREE.MeshStandardMaterial;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = "varying vec2 vClip;\n" + shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n  vClip = gl_Position.xy / gl_Position.w;",
      );
      shader.fragmentShader = (`
        varying vec2 vClip;
        uniform float uP;
        uniform float uOn;
        uniform float uInvert;
        uniform float uAspect;
        uniform vec3 uAccent;
        float maskDist(vec2 c) { return fract(atan(c.x * uAspect, c.y) / 6.2831853); }
      ` + shader.fragmentShader)
        .replace(
          "#include <clipping_planes_fragment>",
          "#include <clipping_planes_fragment>\n  float md = maskDist(vClip);\n  if (uOn > 0.5 && (uInvert > 0.5 ? md <= uP : md > uP)) discard;",
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
           // 針の境界(uP)と、掃き始めの継ぎ目(真上)の両方を光らせる。uP=1 の場面は継ぎ目だけ
           float ed = min(abs(md - uP), min(md, 1.0 - md));
           if (uOn > 0.5 && ed < 0.008) diffuseColor.rgb = mix(diffuseColor.rgb, uAccent * 2.6, 0.9);`,
        );
    };
    mat.customProgramCacheKey = () => cacheKey;
    mesh.material = mat;
  });
  return {
    /** p: 広がり具合 0..1、on: マスクを使うか、aspect: 画面の横/縦、invert: 出ていく場面用に扇形の外だけ残す */
    set(p: number, on: boolean, aspect: number, invert = false) {
      uniforms.uP.value = p;
      uniforms.uOn.value = on ? 1 : 0;
      uniforms.uAspect.value = aspect;
      uniforms.uInvert.value = invert ? 1 : 0;
    },
  };
}
