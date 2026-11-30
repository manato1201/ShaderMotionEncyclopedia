// ドミノの連鎖(Three.js)
// 物理演算を使わず、倒れる角度を閉じた式で決める。
//   1) 1 枚ずつは、倒れ始めてから θ = 90°·(τ / D)² で加速しながら倒れようとする
//   2) 前の 1 枚は、次の 1 枚の背面に当たったところで止まる(当たる角度は次の 1 枚の角度 φ から閉じた式で出る)
//        θmax = φ + asin((S·cosφ − T) / H)   S: 間隔、T: 厚み、H: 高さ
//   3) 次の 1 枚が倒れ始めるのは、前の 1 枚が直立の次の 1 枚に当たる瞬間(θ = asin((S − T) / H))
// 角度は最後の 1 枚から前へ順に決めるので、t だけで全部が決まる。
import * as THREE from "three";

export type Dominoes = {
  count: number;
  height: number;
  thickness: number;
  width: number;
  /** 回転の支点(前の下の辺)どうしの間隔 */
  spacing: number;
  /** 1 枚が倒れきるのにかかる秒数(ぶつからなければ) */
  fall: number;
  /** 最初の 1 枚が倒れ始める時刻 */
  start: number;
};

const D2R = Math.PI / 180;

/** 次の 1 枚が角度 phi(ラジアン)のとき、前の 1 枚が倒れられる最大の角度 */
export function restAngle(d: Dominoes, phi: number): number {
  const s = (d.spacing * Math.cos(phi) - d.thickness) / d.height;
  return phi + Math.asin(Math.min(1, Math.max(-1, s)));
}

/** 前の 1 枚が直立の次の 1 枚に当たるまでの秒数 = 次の 1 枚が倒れ始めるまでの遅れ */
export function chainDelay(d: Dominoes): number {
  const contact = restAngle(d, 0);
  return d.fall * Math.sqrt(contact / (90 * D2R));
}

/** 時刻 t の全部の角度(ラジアン。0 = 直立、π/2 = 倒れきった)。sequential = false なら全部が同時に倒れ始める */
export function dominoAngles(
  d: Dominoes,
  t: number,
  sequential = true,
): number[] {
  const delay = sequential ? chainDelay(d) : 0;
  const out = new Array<number>(d.count);
  let next = Infinity; // 最後の 1 枚の先には何もない
  for (let k = d.count - 1; k >= 0; k--) {
    const tau = Math.min(d.fall, Math.max(0, t - d.start - k * delay));
    const free = 90 * D2R * (tau / d.fall) ** 2;
    const limit = next === Infinity ? 90 * D2R : restAngle(d, next);
    out[k] = Math.min(free, limit);
    next = out[k]!;
  }
  return out;
}

/** 弧の上に並べたドミノ。group の原点が弧の中心。各 1 枚は弧の接線の向きへ倒れる */
export function createDominoArc(
  d: Dominoes,
  radius: number,
  startAngle: number,
  materials: (k: number) => THREE.Material,
  geometry: THREE.BufferGeometry,
): { group: THREE.Group; update(angles: number[]): void } {
  const group = new THREE.Group();
  const pivots: THREE.Object3D[] = [];
  for (let k = 0; k < d.count; k++) {
    const a = startAngle + (k * d.spacing) / radius;
    const base = new THREE.Object3D();
    base.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    // ローカルの +Z を弧の接線(角度が増える向き)へ
    base.rotation.y = -a;
    const pivot = new THREE.Object3D();
    const body = new THREE.Mesh(geometry, materials(k));
    body.position.set(0, d.height / 2, -d.thickness / 2); // 前の下の辺が支点
    body.castShadow = body.receiveShadow = true;
    pivot.add(body);
    base.add(pivot);
    group.add(base);
    pivots.push(pivot);
  }
  return {
    group,
    update(angles) {
      pivots.forEach((p, k) => (p.rotation.x = angles[k]!)); // +X まわりの回転で +Y が +Z(前)へ倒れる
    },
  };
}
