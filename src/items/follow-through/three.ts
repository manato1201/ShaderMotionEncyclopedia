// 遅れてついてくる(フォロースルー)(Three.js)
// 根元の棒は減衰比 1 のばね(行き過ぎない)で目標の角度へ動く。先の節ほど「少し遅れて始まり・減衰が弱く・少し遅い」ばねで同じ目標を追う。
// 角度はばねの段階応答(解析解)の足し合わせなので、t だけで決まる。前のループの動きの残りも足して、ループの頭と尻をつなぐ。
import * as THREE from "three";

/** 減衰ばねの段階応答(0 → 1)。freq: 固有振動数 [Hz]、damping: 減衰比 */
export function spring(t: number, freq: number, damping: number): number {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * freq;
  if (damping >= 1) return 1 - (1 + w * t) * Math.exp(-w * t);
  const wd = w * Math.sqrt(1 - damping * damping);
  const e = Math.exp(-damping * w * t);
  return 1 - e * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

export type FollowThrough = {
  loop: number;
  /** 始まりの角度(度。0 = 真上、+ で左へ倒れる) */
  start: number;
  /** 目標の角度の変化: [時刻, 変化量(度)]。1 周の合計は 0 にする */
  moves: [number, number][];
  /** 根元の棒の長さと、先につながる節の数・長さ */
  rodLength: number;
  links: number;
  linkLength: number;
  /** 根元のばねの振動数(Hz)。節 k は freq·(1 − freqDrop·k) */
  freq: number;
  freqDrop: number;
  /** 節 k の減衰比 1 − dampDrop·k(先ほど揺れが残る) */
  dampDrop: number;
  /** 節 1 つぶんの遅れ(秒) */
  delay: number;
};

/** 節 k(0 = 根元の棒)の時刻 t の角度(度)。rigid = true なら全部が根元と同じ(一体で動く) */
export function linkAngle(
  f: FollowThrough,
  k: number,
  t: number,
  rigid = false,
): number {
  const j = rigid ? 0 : k;
  const freq = f.freq * (1 - f.freqDrop * j);
  const damping = 1 - f.dampDrop * j;
  const lag = j * f.delay;
  let a = f.start;
  for (const [at, delta] of f.moves) {
    a += delta * spring(t - at - lag, freq, damping);
    a += delta * spring(t + f.loop - at - lag, freq, damping); // 前のループの残り
  }
  return a;
}

/** 根元の棒と節の列を作る。group の原点が支点 */
export function createChain(
  f: FollowThrough,
  rodMaterial: THREE.Material,
  linkMaterial: THREE.Material,
  tipMaterial: THREE.Material,
): {
  group: THREE.Group;
  tip: THREE.Object3D;
  update(t: number, rigid: boolean): void;
} {
  const group = new THREE.Group();
  const segs: THREE.Group[] = [];
  for (let k = 0; k <= f.links; k++) {
    const len = k === 0 ? f.rodLength : f.linkLength;
    const r = k === 0 ? 0.035 : 0.026 * (1 - (0.4 * k) / f.links);
    const seg = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 6, 16),
      k === 0 ? rodMaterial : linkMaterial,
    );
    body.position.y = len / 2;
    const joint = new THREE.Mesh(
      new THREE.SphereGeometry(r * 1.6, 20, 12),
      linkMaterial,
    );
    seg.add(body, joint);
    body.castShadow = joint.castShadow = true;
    group.add(seg);
    segs.push(seg);
  }
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 24, 16),
    tipMaterial,
  );
  tip.castShadow = true;
  group.add(tip);
  return {
    group,
    tip,
    update(t: number, rigid: boolean) {
      let x = 0,
        y = 0;
      segs.forEach((seg, k) => {
        const a = THREE.MathUtils.degToRad(linkAngle(f, k, t, rigid));
        seg.position.set(x, y, 0);
        seg.rotation.z = a;
        const len = k === 0 ? f.rodLength : f.linkLength;
        x -= Math.sin(a) * len;
        y += Math.cos(a) * len;
      });
      tip.position.set(x, y, 0);
    },
  };
}
