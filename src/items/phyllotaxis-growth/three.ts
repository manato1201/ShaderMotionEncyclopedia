// 葉序のらせん(黄金角)(Three.js)
// i 番目の粒を角度 i·φ の向きに置く(φ = 黄金角 ≈ 137.5°)。中心から外へ押し出されて育つように、
// 今の個数 N から数えた順位 m = N − i で半径 r = c·√m を決める(面積が順位に比例するので、粒の密度が一定)。
// φ を 45° のような割り切れる角度にすると、粒は 8 本の筋に並び、筋の間に隙間が開く。
import * as THREE from "three";

export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ≈ 2.39996 rad ≈ 137.508°

export type Phyllotaxis = {
  /** 粒の最大数 */
  max: number;
  /** 半径の係数 c(r = c·√m) */
  spacing: number;
  /** 育ちきった粒の半径 */
  size: number;
};

/** i 番目の粒の位置(x, z)と大きさの倍率。count は今の個数(小数でよい)。angle は 1 粒ごとに回す角度(ラジアン) */
export function floret(
  p: Phyllotaxis,
  i: number,
  count: number,
  angle: number,
): { x: number; z: number; scale: number; rank: number } {
  const m = count - i; // 中心から数えた順位(新しい粒ほど小さい)
  if (m <= 0) return { x: 0, z: 0, scale: 0, rank: 0 };
  const r = p.spacing * Math.sqrt(m);
  const a = i * angle;
  const grow = Math.min(1, m); // 生まれてから 1 粒ぶんの間に 0 → 1
  return {
    x: r * Math.cos(a),
    z: r * Math.sin(a),
    scale: grow * (0.6 + 0.4 * Math.min(1, m / 60)),
    rank: m,
  };
}

/** 粒の群を InstancedMesh で作る。update(count, angle, shrink) で並べ直す */
export function createPhyllotaxis(
  p: Phyllotaxis,
  material: THREE.Material,
  young: THREE.Color,
  old: THREE.Color,
): {
  mesh: THREE.InstancedMesh;
  update(count: number, angle: number, shrink?: number): void;
} {
  const geo = new THREE.SphereGeometry(p.size, 16, 12);
  const mesh = new THREE.InstancedMesh(geo, material, p.max);
  mesh.castShadow = mesh.receiveShadow = true;
  const m4 = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    s = new THREE.Vector3(),
    v = new THREE.Vector3();
  const c = new THREE.Color();
  return {
    mesh,
    update(count, angle, shrink = 1) {
      for (let i = 0; i < p.max; i++) {
        const f = floret(p, i, count, angle);
        const k = f.scale * shrink;
        v.set(f.x, p.size * k, f.z);
        s.setScalar(Math.max(k, 1e-4));
        mesh.setMatrixAt(i, m4.compose(v, q, s));
        mesh.setColorAt(i, c.copy(young).lerp(old, Math.min(1, f.rank / 80)));
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}
