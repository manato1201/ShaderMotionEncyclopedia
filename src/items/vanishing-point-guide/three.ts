// 消失点へ集まる線で奥行きを引く(Three.js)
// 平行な線は画面の中で一点(消失点)へ集まって見える。床や天井の縁に沿ってガイド線を引くと、奥行きの向きと深さが一本の収束として読める。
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

export const VP = new THREE.Vector3(0, 1.3, -14);
export const GUIDE_COUNT = 4;
export function createVanishingGuides() {
  const group = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    for (const x of [-2.1, 2.1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.0, 0.34), mat("#e4dfd6", 0.55));
      col.position.set(x, 1.5, -k * 2.2);
      col.castShadow = col.receiveShadow = true;
      group.add(col);
    }
  }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.035, 12, 64),
    new THREE.MeshStandardMaterial({ color: "#16181c", emissive: "#3fd8c7", emissiveIntensity: 2.2, roughness: 0.6 }),
  );
  ring.position.copy(VP).z = -13.2;
  group.add(ring);
  const starts = [
    new THREE.Vector3(-2.4, 0.02, 2.4), new THREE.Vector3(2.4, 0.02, 2.4),
    new THREE.Vector3(-2.4, 2.9, 2.4), new THREE.Vector3(2.4, 2.9, 2.4),
  ];
  const pts: THREE.Vector3[] = [];
  for (const s of starts) pts.push(s, VP.clone());
  const guides = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: "#3fd8c7", transparent: true, opacity: 0.85 }),
  );
  group.add(guides);
  return {
    group,
    update(_t: number, on: boolean) {
      guides.visible = on;
      ring.visible = on;
    },
  };
}
