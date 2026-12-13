// 地面での高さ(遠い物ほど画面の上)(Three.js)
// 同じ地面に立つ物は、遠いほど足元が画面の上へ寄り、地平線へ近づく。足元の位置と地平線までの距離だけで、大きさを見なくても前後が読める。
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
export const SPACING = 2.0;
export const EYE_Y = 1.6;
function figure(color: string): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 1.05, 8, 24), mat(color, 0.5));
  body.position.y = 0.715; // 足元 0・胴の上端 1.43
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 20), mat(color, 0.5));
  head.position.y = 1.56; // 頭頂 1.70
  body.castShadow = head.castShadow = true;
  g.add(body, head);
  return g;
}
export function createRelativeHeight() {
  const group = new THREE.Group();
  const marks: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const x = i % 2 === 0 ? -0.95 : 0.95;
    const z = -i * SPACING;
    const f = figure(i === 0 ? "#3fd8c7" : "#e4dfd6");
    f.position.set(x, 0, z);
    group.add(f);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.4, 48),
      new THREE.MeshBasicMaterial({ color: "#3fd8c7", side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.012, z);
    group.add(ring);
    marks.push(ring);
  }
  const horizon = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.03, 0.03),
    new THREE.MeshStandardMaterial({ color: "#16181c", emissive: "#3fd8c7", emissiveIntensity: 1.8, roughness: 0.6 }),
  );
  horizon.position.set(0, EYE_Y, -14);
  group.add(horizon);
  return {
    group,
    update(_t: number, on: boolean) {
      for (const m of marks) m.visible = on;
      horizon.visible = on;
    },
  };
}
