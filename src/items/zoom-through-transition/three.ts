// くぐり抜けズーム(輪を通って替わる)(Three.js)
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

/** 輪と短い筒。筒の内側で場面の入れ替えを隠す */
export function createPortalRing(mat: THREE.Material, glowMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.07, 20, 72), mat);
  ring.castShadow = true;
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.8, 72, 1, true),
    new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.9, side: THREE.DoubleSide }),
  );
  tube.rotation.x = Math.PI / 2;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.018, 10, 72), glowMat);
  lip.position.z = 0.4;
  g.add(ring, tube, lip);
  g.position.y = 1.25;
  return g;
}

/**
 * くぐり抜けのカメラの姿勢。pe は ease 済みの進行、dir は 1 = A→B、-1 = B→A。
 * A 側は z=4.8 から -z を向き、B 側は z=-3.4 から +z を向く。輪の面 z=0 は進行の真ん中で過ぎる。
 * 画角はくぐる瞬間に 38°→56° と広がって速度感を出す。
 */
export function zoomThroughPose(pe: number, dir: number) {
  const q = dir === -1 ? 1 - pe : pe;
  const z = q < 0.5 ? 4.8 - 9.6 * q : -6.8 * (q - 0.5);
  const blend = Math.min(1, Math.max(0, (q - 0.42) / 0.16));
  return {
    position: new THREE.Vector3(0, 1.25, z),
    target: new THREE.Vector3(0, 1.1, -2.0 + 4.5 * blend),
    fov: 38 + 18 * Math.sin(Math.PI * q),
  };
}
