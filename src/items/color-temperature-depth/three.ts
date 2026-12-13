// 色温度で前後を分ける(暖色は手前)(Three.js)
// 暖かい色は手前へ、冷たい色は奥へ退いて見える。同じ形の列を暖色から寒色へ段階的に変えると、明度をそろえたままでも前後の順序が読める。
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
export const WARM = new THREE.Color("#ffb056");
export const COOL = new THREE.Color("#6fb7ff");
/** 色温度の目安(K)。手前 3200 から奥 7500 へ */
export function kelvinAt(i: number, on: boolean): number {
  return on ? 3200 + (7500 - 3200) * depthT(i, COUNT) : 3200;
}
export function createColorTemperature() {
  const group = new THREE.Group();
  const balls: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 40, 28),
      new THREE.MeshStandardMaterial({ color: WARM.clone(), roughness: 0.42 }),
    );
    ball.position.set(i % 2 === 0 ? -0.75 : 0.75, 0.55, -i * SPACING);
    ball.castShadow = ball.receiveShadow = true;
    group.add(ball);
    balls.push(ball);
  }
  return {
    group,
    update(_t: number, on: boolean) {
      balls.forEach((b, i) => {
        (b.material as THREE.MeshStandardMaterial).color
          .copy(WARM)
          .lerp(COOL, on ? depthT(i, COUNT) : 0);
      });
    },
  };
}
