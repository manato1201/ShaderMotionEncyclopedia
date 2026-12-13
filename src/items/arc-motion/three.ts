// 弧を描く動き(Three.js)
// 2 点 A(-1.6, 1.0)・B(1.6, 1.0) の間を往復する。直線では弦の上をそのまま進み、
// 弧では弦から最大 0.9 高い円弧の上を進む。腕や頭のように関節を軸に回る動きは、
// 直線ではなく弧になるので、こちらが自然に見える。
// 円弧は弦の半分 a=1.6 と高さ h=0.9 から決まる: 半径 R=(a²+h²)/(2h)=1.87、
// 中心角の半分 θ=asin(a/R)=58.7°、弧長 2Rθ=3.84(直線 3.2 の約 1.20 倍)。
import * as THREE from "three";

/** 始点と終点(弦の両端)。距離は 3.2 */
export const ARC_A = new THREE.Vector3(-1.6, 1.0, 0);
export const ARC_B = new THREE.Vector3(1.6, 1.0, 0);
/** 弦から弧の頂点までの高さ */
export const ARC_HEIGHT = 0.9;
/** ループの長さ(秒) */
export const ARC_LOOP = 6;

const HALF = (ARC_B.x - ARC_A.x) / 2; // 弦の半分 1.6
/** 円弧の半径 R=(a²+h²)/(2h) */
export const ARC_RADIUS = (HALF * HALF + ARC_HEIGHT * ARC_HEIGHT) / (2 * ARC_HEIGHT);
/** 中心角の半分 θ=asin(a/R)(ラジアン。約 58.7°) */
export const ARC_HALF_ANGLE = Math.asin(HALF / ARC_RADIUS);
/** 弧長 2Rθ(約 3.84) */
export const ARC_LENGTH = 2 * ARC_RADIUS * ARC_HALF_ANGLE;
/** 直線の長さ(弦の長さ 3.2) */
export const CHORD_LENGTH = ARC_B.x - ARC_A.x;
/** 円弧の中心の高さ(弦の高さ + h - R。約 0.03) */
const CENTER_Y = ARC_A.y + ARC_HEIGHT - ARC_RADIUS;

/**
 * 進み具合 u(0..1)の位置を out に書いて返す。
 * on では円弧の上(x=R·sinφ、y=中心+R·cosφ、φ は -θ..θ)、
 * off では弦の上を直線で進む。一致するのは両端だけで、u=0.5 では弧が頂点(高さ 1.9)、直線は弦の高さ 1.0 のまま。
 */
export function arcPoint(u: number, on: boolean, out: THREE.Vector3): THREE.Vector3 {
  if (!on) return out.lerpVectors(ARC_A, ARC_B, u);
  const phi = -ARC_HALF_ANGLE + 2 * ARC_HALF_ANGLE * u;
  return out.set(
    ARC_RADIUS * Math.sin(phi),
    CENTER_Y + ARC_RADIUS * Math.cos(phi),
    0,
  );
}

/**
 * 進む向き(長さ 1)を out に書いて返す。dir は往路 +1・復路 -1。
 * 弧では向きが -θ..θ の範囲で回り続け、直線では水平のまま変わらない。
 */
export function arcTangent(
  u: number,
  on: boolean,
  dir: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  if (!on) return out.set(dir, 0, 0);
  const phi = -ARC_HALF_ANGLE + 2 * ARC_HALF_ANGLE * u;
  return out.set(dir * Math.cos(phi), -dir * Math.sin(phi), 0);
}

/** 弦からの高さ(u=0.5 で最大の 0.9、直線では常に 0) */
export function arcLift(u: number, on: boolean): number {
  if (!on) return 0;
  const phi = -ARC_HALF_ANGLE + 2 * ARC_HALF_ANGLE * u;
  return CENTER_Y + ARC_RADIUS * Math.cos(phi) - ARC_A.y;
}

/**
 * 6 秒のループ: 0.6s 止まる → 2.4s かけて A から B へ → 0.6s 止まる → 2.4s かけて戻る。
 * 出入りは smoothstep でゆっくりにする。戻り値は進み具合 u と向き dir。
 */
export function arcProgress(t: number): { u: number; dir: number } {
  const s = (a: number, b: number, x: number) => {
    const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return v * v * (3 - 2 * v);
  };
  const x = ((t % ARC_LOOP) + ARC_LOOP) % ARC_LOOP;
  if (x < 3.6) return { u: s(0.6, 3.0, x), dir: 1 };
  return { u: 1 - s(3.6, 6.0, x), dir: -1 };
}
