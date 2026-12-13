// 遠いほど暗く落とす(明度で奥行き)(Three.js)
// 同じ色の物を奥へ並べ、遠い物ほど明度を落とす。形や大きさを変えなくても、明るさの階段だけで前後の順序が読めるようになる。暗い舞台では霧よりも素直に効く手がかり。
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
export const DARKEN = 0.72;
/** i 番目の明度倍率。on のときだけ遠いほど暗い */
export function brightnessAt(i: number, on: boolean): number {
  return on ? 1 - DARKEN * depthT(i, COUNT) : 1;
}
export function createDepthDarkening() {
  const group = new THREE.Group();
  const base = new THREE.Color("#ff6f61");
  const balls: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.MeshStandardMaterial({ color: base.clone(), roughness: 0.42 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), m);
    ball.position.set(i % 2 === 0 ? -0.75 : 0.75, 0.34, -i * SPACING);
    ball.castShadow = ball.receiveShadow = true;
    group.add(ball);
    balls.push(ball);
  }
  return {
    group,
    update(_t: number, on: boolean) {
      balls.forEach((b, i) => {
        (b.material as THREE.MeshStandardMaterial).color.copy(base).multiplyScalar(brightnessAt(i, on));
      });
    },
  };
}
