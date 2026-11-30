// 中心から広がる波紋(Three.js)
// 格子に並べた角柱の高さを、中心からの距離 r で遅らせて減衰させる。
//   h(r, t) = A · e^(−r / D) · sin(2π · (t / T − r / λ))
// r / λ が「遅れ」(λ 進むごとに 1 周期遅れる)、e^(−r / D) が「減衰」。比較の off は全部が同じ位相・同じ振れ幅。
// InstancedMesh なので、何百本でも描画呼び出しは 1 回。
import * as THREE from "three";

export type Ripple = {
  /** 1 辺の本数と間隔 */
  count: number;
  spacing: number;
  /** 振れ幅 A・波長 λ・周期 T・減衰の距離 D */
  amplitude: number;
  wavelength: number;
  period: number;
  decay: number;
  /** 止まっているときの高さ */
  base: number;
};

/** 距離 r の柱の時刻 t の高さの変化。delayed = false なら全部が同じ動き */
export function rippleHeight(
  p: Ripple,
  r: number,
  t: number,
  delayed: boolean,
): number {
  if (!delayed) return p.amplitude * Math.sin((2 * Math.PI * t) / p.period);
  return (
    p.amplitude *
    Math.exp(-r / p.decay) *
    Math.sin(2 * Math.PI * (t / p.period - r / p.wavelength))
  );
}

/** 角柱の格子を作る。geometry は底が y = 0、高さ 1 の形にしておく(縦の倍率 = 高さ) */
export function createRippleGrid(
  p: Ripple,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  low: THREE.ColorRepresentation,
  high: THREE.ColorRepresentation,
) {
  const n = p.count * p.count;
  const mesh = new THREE.InstancedMesh(geometry, material, n);
  const half = ((p.count - 1) * p.spacing) / 2;
  const cells = Array.from({ length: n }, (_, k) => {
    const x = (k % p.count) * p.spacing - half;
    const z = Math.floor(k / p.count) * p.spacing - half;
    return { x, z, r: Math.hypot(x, z) };
  });
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  const cLow = new THREE.Color(low);
  const cHigh = new THREE.Color(high);
  const update = (t: number, delayed: boolean) => {
    cells.forEach((cell, k) => {
      const h = rippleHeight(p, cell.r, t, delayed);
      m.makeScale(1, p.base + h, 1).setPosition(cell.x, 0, cell.z);
      mesh.setMatrixAt(k, m);
      // 持ち上がった柱ほど差し色に寄せる
      mesh.setColorAt(
        k,
        c.copy(cLow).lerp(cHigh, THREE.MathUtils.clamp(h / p.amplitude, 0, 1)),
      );
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  };
  update(0, true);
  return { mesh, update };
}
