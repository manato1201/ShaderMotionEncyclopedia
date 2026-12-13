// 影のずれで奥行きの面を読む(Three.js)
// 浮いた物の影は、光の向きへずれて地面に落ちる。影と物のずれの向きと距離がそろうと、物がどの奥行きの面にいるかが影の位置から読める。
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

export const COUNT = 6;
export const SPACING = 1.8;
export const SHADOW_OFFSET = new THREE.Vector2(0.62, 0.38);
export function createShadowDepth() {
  const group = new THREE.Group();
  const shadows: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const x = i % 2 === 0 ? -0.85 : 0.85;
    const z = -i * SPACING;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 28), mat("#9a8cff", 0.42));
    ball.position.set(x, 0.95, z);
    ball.receiveShadow = true;
    group.add(ball);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.4, 40),
      new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.5, depthWrite: false }),
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x + SHADOW_OFFSET.x, 0.012, z + SHADOW_OFFSET.y);
    group.add(disc);
    shadows.push(disc);
  }
  return {
    group,
    update(_t: number, on: boolean) {
      for (const s of shadows) s.visible = on;
    },
  };
}
