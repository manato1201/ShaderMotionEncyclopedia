// 回転遷移(一回転して替わる)(Three.js)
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
 * 一回転の角度(ラジアン)。A→B は +360°、B→A は逆回転で戻る。
 * 入れ替えは背を向けた 180°(p=0.5)の瞬間。
 */
export function spinAngle(pe: number, dir: number): number {
  return (dir === -1 ? -1 : 1) * pe * Math.PI * 2;
}

/** 足元の軌跡の輪。回転の間だけ光って中心と勢いを示す */
export function createTrailRing(accent: THREE.ColorRepresentation) {
  const mat = new THREE.MeshStandardMaterial({
    color: "#16181c",
    emissive: new THREE.Color(accent),
    emissiveIntensity: 0,
    roughness: 0.6,
    transparent: true,
    opacity: 0.9,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.68, 96), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.006;
  return {
    mesh,
    set(amount: number) {
      mat.emissiveIntensity = 2.6 * amount;
    },
  };
}
