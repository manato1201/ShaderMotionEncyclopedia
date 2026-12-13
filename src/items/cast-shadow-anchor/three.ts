// 伸びる影が足元を留める(Three.js)
// 斜めの光で伸びる影は、物の真下の地面の一点から始まる。影の根元が接地の位置を留めるので、浮いた物でも地面のどこにいるかが読める。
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

export const SHADOW_STRETCH = 1.46; // 半径 0.36 × 1.46 ≈ |ずれ|/2 で、根元が真下・先がずれの位置に来る
export const SHADOW_OFFSET = new THREE.Vector2(0.95, -0.45);
/** 時刻 t の球の位置 */
export function ballAt(t: number): THREE.Vector3 {
  const a = (2 * Math.PI * t) / LOOP;
  return new THREE.Vector3(1.55 * Math.cos(a), 1.1 + 0.35 * Math.sin(a), -0.4 + 0.5 * Math.sin(a));
}
export function createCastShadowAnchor() {
  const group = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 48, 32), mat("#ff6f61", 0.4));
  ball.receiveShadow = true;
  group.add(ball);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 48),
    new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.55, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(SHADOW_STRETCH, 1, 1);
  group.add(shadow);
  const anchorPts = [new THREE.Vector3(), new THREE.Vector3()];
  const anchor = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(anchorPts),
    new THREE.LineBasicMaterial({ color: "#ff6f61", transparent: true, opacity: 0.7 }),
  );
  group.add(anchor);
  for (let i = 0; i < 3; i++) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), mat("#8d939b", 0.65));
    block.position.set(-2.4 + i * 2.4, 0.3, -3.2);
    block.castShadow = block.receiveShadow = true;
    group.add(block);
  }
  return {
    group,
    update(t: number, on: boolean) {
      const p = ballAt(t);
      ball.position.copy(p);
      shadow.position.set(p.x + SHADOW_OFFSET.x * 0.5, 0.012, p.z + SHADOW_OFFSET.y * 0.5);
      shadow.rotation.z = Math.atan2(-SHADOW_OFFSET.y, SHADOW_OFFSET.x);
      (shadow.material as THREE.MeshBasicMaterial).opacity = 0.65 - 0.18 * ((p.y - 0.75) / 0.7);
      const pos = anchor.geometry.attributes.position as THREE.BufferAttribute;
      pos.setXYZ(0, p.x, p.y - 0.36, p.z);
      pos.setXYZ(1, p.x, 0.015, p.z);
      pos.needsUpdate = true;
      shadow.visible = on;
      anchor.visible = on;
    },
  };
}
