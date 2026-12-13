// ぼけで焦点面からの距離を読む(Three.js)
// 焦点の合った面から離れるほど、像は大きくぼける。ぼけの量が焦点面からの距離を表すので、合焦した一列を基準に前後の順序が読める。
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

export const COUNT = 7;
export const SPACING = 1.7;
/** 焦点の位置(何番目の列か)。手前から奥へ移って戻る */
export function focusIndexAt(t: number): number {
  return (COUNT - 1) * cycle(t);
}
/** i 番目のぼけ量 0..1 */
export function blurAt(i: number, t: number, on: boolean): number {
  return on ? Math.min(1, Math.abs(i - focusIndexAt(t)) / 3) : 0;
}
export function createBlurDepth() {
  const group = new THREE.Group();
  const cores: THREE.Mesh[] = [];
  const halos: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const x = i % 2 === 0 ? -0.75 : 0.75;
    const z = -i * SPACING;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 40, 28),
      new THREE.MeshStandardMaterial({ color: "#ff6f61", roughness: 0.42, transparent: true }),
    );
    core.position.set(x, 0.55, z);
    core.castShadow = core.receiveShadow = true;
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 32, 24),
      new THREE.MeshBasicMaterial({ color: "#ff9a8a", transparent: true, opacity: 0, depthWrite: false }),
    );
    halo.position.copy(core.position);
    group.add(core, halo);
    cores.push(core);
    halos.push(halo);
  }
  return {
    group,
    update(t: number, on: boolean) {
      for (let i = 0; i < COUNT; i++) {
        const b = blurAt(i, t, on);
        (cores[i]!.material as THREE.MeshStandardMaterial).opacity = 1 - 0.45 * b;
        const h = halos[i]!;
        (h.material as THREE.MeshBasicMaterial).opacity = 0.34 * b;
        h.scale.setScalar(1 + 0.85 * b);
        h.visible = on && b > 0.02;
      }
    },
  };
}
