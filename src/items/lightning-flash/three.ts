// 稲光の閃光(Three.js)
// 閃光は exp(-k·|Δt|) の減衰に、0.09 秒遅れた副閃光(55%)を重ねると雷らしくなる。
// 強さは t だけの式なので、どのコマから再生しても同じ光り方になる。
import * as THREE from "three";

/** 閃光の時刻(ループ内の秒)と強さ */
export const STRIKES: [number, number][] = [
  [1.0, 1.0],
  [3.0, 1.0],
  [4.6, 0.8],
];

/** 時刻 t の閃光の強さ(0〜約 1.16) */
export function flashLevel(loop: number, t: number): number {
  const ph = ((t % loop) + loop) % loop;
  let v = 0;
  for (const [at, amp] of STRIKES) {
    v += amp * Math.exp(-8 * Math.abs(ph - at));
    v += amp * 0.55 * Math.exp(-14 * Math.abs(ph - at - 0.09)); // 副閃光
  }
  return v;
}

/** 雨の筋。固定シードの位置を t で落とし、床で巻き戻す */
export function createRain(count: number, seed: number, material: THREE.Material): { points: THREE.Points; update(t: number): void } {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    base[i * 3] = (rand() - 0.5) * 9;
    base[i * 3 + 1] = rand() * 4.5;
    base[i * 3 + 2] = (rand() - 0.5) * 5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  return {
    points,
    update(t: number) {
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const y = 4.5 - ((base[i * 3 + 1]! + t * 3.0) % 4.5); // 6s で 18 = 高さ 4.5 の 4 倍、ループ頭尾が一致
        pos.setXYZ(i, base[i * 3]! + y * 0.08, y, base[i * 3 + 2]!);
      }
      pos.needsUpdate = true;
    },
  };
}
