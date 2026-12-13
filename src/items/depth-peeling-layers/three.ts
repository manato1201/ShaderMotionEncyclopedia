// 層を剥がして前後を見せる(Three.js)
// 重なった半透明の層を奥行き方向へ引き離すと、どの層が手前でどれが奥かが分解図のように読める。重なったままでは混ざる色も、剥がすと一枚ずつ確かめられる。
import * as THREE from "three";

export const LOOP = 8;
/** 0 → 1 → 0 の往復(ループの頭と尻で一致) */
export const cycle = (t: number): number => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / LOOP);
/** カメラの横揺れ。視差で奥行きが読める */
export const swayX = (t: number): number => 0.35 * Math.cos((2 * Math.PI * t) / LOOP);
/** 並びの中の位置 0..1 */
export const depthT = (i: number, n: number): number => (n <= 1 ? 0 : i / (n - 1));
export const mat = (color: string, roughness = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });

export const LAYERS = 5;
export const GAP_MIN = 0.12;
export const GAP_MAX = 0.97;
/** 時刻 t の層の間隔。on のときだけ開く */
export function gapAt(t: number, on: boolean): number {
  return on ? GAP_MIN + (GAP_MAX - GAP_MIN) * cycle(t) : GAP_MIN;
}
export function createDepthPeeling() {
  const group = new THREE.Group();
  const colors = ["#3fd8c7", "#6fb7ff", "#9a8cff", "#ff8fb0", "#ffb056"];
  const slabs: THREE.Mesh[] = [];
  for (let i = 0; i < LAYERS; i++) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(2.6 - i * 0.22, 1.8 - i * 0.14, 0.07),
      new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.4, transparent: true, opacity: 0.62 }),
    );
    slab.position.set(0, 1.25, -i * GAP_MIN);
    slab.castShadow = slab.receiveShadow = true;
    group.add(slab);
    slabs.push(slab);
  }
  return {
    group,
    update(t: number, on: boolean) {
      const gap = gapAt(t, on);
      const open = on ? cycle(t) : 0;
      slabs.forEach((s, i) => {
        s.position.z = -i * gap;
        s.position.x = (i - (LAYERS - 1) / 2) * 0.35 * open;
      });
    },
  };
}
