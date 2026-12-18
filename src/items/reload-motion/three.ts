// リロード(Three.js)
// 構えた銃のマガジンを外して落とし、腰のポーチから新しいマガジンを挿して、
// チャージングハンドルを引いて再び構える一連の動き。手とマガジンの位置は
// 区間ごとの補間(キーフレーム)で決め、落下だけ重力の放物線にする。
// 比較用の off は、マガジンが一瞬で入れ替わるだけの動き。
import * as THREE from "three";
import { clamp, smoothstep } from "../../kit/math";

export const LOOP = 6;

/** 構えの基準位置(人物の原点から) */
export const AIM = {
  gun: new THREE.Vector3(0.38, 1.38, 0),
  magWell: new THREE.Vector3(0.34, 1.20, 0),
  handR: new THREE.Vector3(0.16, 1.28, -0.04),
  handL: new THREE.Vector3(0.68, 1.32, 0.03),
  pouch: new THREE.Vector3(0.02, 0.98, 0.30),
} as const;

export type ReloadState = {
  phase: string;
  /** 銃の傾き(ラジアン。負で銃口が下がる) */
  gunTilt: number;
  handL: THREE.Vector3;
  handR: THREE.Vector3;
  /** 装着・携行中のマガジンの位置と傾き */
  magPos: THREE.Vector3;
  magTilt: number;
  magVisible: boolean;
  /** 落とした空マガジンの位置と不透明度 */
  droppedPos: THREE.Vector3;
  droppedOpacity: number;
  /** チャージングハンドルの引き量 0..1 */
  bolt: number;
};

const seg = (t: number, a: number, b: number) => smoothstep(a, b, clamp(t, a, b));
const mixV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);

/** 時刻 t の状態。on = 一連のリロード / off = 一瞬で入れ替わるだけ */
export function reloadState(t: number, on: boolean): ReloadState {
  const x = ((t % LOOP) + LOOP) % LOOP;
  if (!on) {
    return {
      phase: x < 2 ? "構え" : "入れ替わり(瞬間)",
      gunTilt: 0,
      handL: AIM.handL.clone(),
      handR: AIM.handR.clone(),
      magPos: AIM.magWell.clone(),
      magTilt: 0.18,
      magVisible: true,
      droppedPos: new THREE.Vector3(0.34, 0.12, 0.1),
      droppedOpacity: 0,
      bolt: 0,
    };
  }
  // 銃の傾き: 外すときに下げ、挿したら戻す
  const tilt = -0.38 * (seg(x, 1.2, 1.6) - seg(x, 3.4, 3.9));
  const gunDrop = new THREE.Vector3(0, -0.07 * (seg(x, 1.2, 1.6) - seg(x, 3.4, 3.9)), 0);
  const magWell = AIM.magWell.clone().add(gunDrop);
  const pouch = AIM.pouch.clone();
  let phase: string;
  let handL = AIM.handL.clone();
  let magPos = magWell.clone();
  let magVisible = true;
  let droppedPos = new THREE.Vector3(0.34, 0.12, 0.12);
  let droppedOpacity = 0;
  let bolt = 0;
  if (x < 1.2) {
    phase = "構え";
  } else if (x < 1.7) {
    phase = "マガジンを外す";
    magPos = mixV(magWell, magWell.clone().add(new THREE.Vector3(-0.02, -0.16, 0.02)), seg(x, 1.55, 1.7));
    handL = magPos.clone().add(new THREE.Vector3(0, 0.05, 0.03));
  } else if (x < 2.3) {
    phase = "空マガジンを落とす";
    const u = (x - 1.7) / 0.6;
    droppedPos = new THREE.Vector3(0.32 + u * 0.06, Math.max(1.04 - 4.9 * u * u * 0.6, 0.12), 0.04 + u * 0.08);
    droppedOpacity = 1;
    magVisible = false;
    handL = mixV(magWell.clone().add(new THREE.Vector3(0, -0.1, 0.05)), pouch, seg(x, 1.8, 2.3));
  } else if (x < 2.9) {
    phase = "新しいマガジンを取る";
    droppedOpacity = 1;
    handL = mixV(pouch, pouch.clone().add(new THREE.Vector3(0.10, 0.10, -0.08)), seg(x, 2.3, 2.9));
    magPos = handL.clone().add(new THREE.Vector3(0.02, -0.08, -0.02));
    magVisible = x > 2.45;
  } else if (x < 3.6) {
    phase = "マガジンを挿す";
    droppedOpacity = 1;
    const from = pouch.clone().add(new THREE.Vector3(0.12, 0.02, -0.10));
    magPos = mixV(from, magWell, seg(x, 2.9, 3.45));
    if (x > 3.45) magPos.y += Math.sin((x - 3.45) / 0.15 * Math.PI) * 0.012; // 叩いて押し込む
    handL = magPos.clone().add(new THREE.Vector3(-0.02, -0.10, 0.04));
  } else if (x < 4.3) {
    phase = "チャージングハンドルを引く";
    droppedOpacity = 1;
    magPos = magWell.clone();
    const pull = seg(x, 3.6, 3.95) - seg(x, 3.95, 4.2);
    bolt = pull;
    handL = mixV(new THREE.Vector3(0.30, 1.44, 0.10), new THREE.Vector3(0.10, 1.44, 0.10), pull);
    if (x > 4.15) handL = mixV(handL, AIM.handL, seg(x, 4.15, 4.3));
  } else {
    phase = "構えに戻る";
    magPos = AIM.magWell.clone();
    handL = AIM.handL.clone();
    droppedOpacity = 1 - seg(x, 5.3, 6.0);   // ループの継ぎ目で消す
  }
  return {
    phase,
    gunTilt: tilt,
    handL,
    handR: AIM.handR.clone().add(gunDrop),
    magPos,
    magTilt: 0.18 + tilt * 0.6,
    magVisible,
    droppedPos,
    droppedOpacity,
    bolt,
  };
}
