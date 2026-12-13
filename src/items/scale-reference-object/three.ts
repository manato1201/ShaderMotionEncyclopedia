// 既知の大きさの物を添える(Three.js)
// 人の背丈など、大きさの分かっている物を添えると、隣の物の実寸がその場で測れる。物差しがないと、巨大な物も小さな模型も同じ絵になってしまう。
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

export const FIGURE_HEIGHT = 1.7;
export const DOOR_HEIGHT = 3.4;
export function createScaleReference() {
  const group = new THREE.Group();
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, DOOR_HEIGHT, 0.24), mat("#8d939b", 0.6));
  door.position.set(0.55, DOOR_HEIGHT / 2, -2.5);
  door.castShadow = door.receiveShadow = true;
  group.add(door);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 0.4), mat("#2a2d33", 0.8));
  lintel.position.set(0.55, DOOR_HEIGHT + 0.15, -2.5);
  lintel.castShadow = true;
  group.add(lintel);
  const figure = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 1.05, 8, 24), mat("#ff6f61", 0.5));
  body.position.y = 0.715; // 足元 0・胴の上端 1.43
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 20), mat("#ff6f61", 0.5));
  head.position.y = 1.56; // 頭頂 1.70 = FIGURE_HEIGHT
  body.castShadow = head.castShadow = true;
  figure.add(body, head);
  figure.position.set(-0.85, 0, -2.5);
  group.add(figure);
  for (let i = 0; i < 3; i++) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8 + i * 0.5, 0.8), mat("#e4dfd6", 0.6));
    block.position.set(-2.6 + i * 0.2, (0.8 + i * 0.5) / 2, -5 - i * 1.6);
    block.castShadow = block.receiveShadow = true;
    group.add(block);
  }
  return {
    group,
    update(_t: number, on: boolean) {
      figure.visible = on;
    },
  };
}
