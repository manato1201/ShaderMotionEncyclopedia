// 地平線は目の高さに置く(Three.js)
// 地平線(アイレベル)は、カメラの目の高さと同じ高さに現れる。目線の線を引いておくと、物の頭が線より上か下かで、目の高さより高いか低いかがそのまま読める。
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

export const EYE_MIN = 1.15;
export const EYE_MAX = 1.85;
export const LINE_Z = -6;
/** 時刻 t の目の高さ。地平線はこの高さに現れる */
export function eyeHeightAt(t: number): number {
  return EYE_MIN + (EYE_MAX - EYE_MIN) * cycle(t);
}
export function createHorizonLine() {
  const group = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.11, 3.0, 20),
      mat(i === 2 ? "#ffb056" : "#e4dfd6", 0.5),
    );
    pole.position.set((i - 2) * 1.5, 1.5, -3.5);
    pole.castShadow = pole.receiveShadow = true;
    group.add(pole);
  }
  for (let i = 0; i < 4; i++) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7 + i * 0.35, 0.7), mat("#8d939b", 0.7));
    block.position.set(-2.4 + i * 1.6, (0.7 + i * 0.35) / 2, -1.2);
    block.castShadow = block.receiveShadow = true;
    group.add(block);
  }
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.035, 0.035),
    new THREE.MeshStandardMaterial({ color: "#16181c", emissive: "#ffb056", emissiveIntensity: 2.4, roughness: 0.6 }),
  );
  line.position.set(0, EYE_MIN, LINE_Z);
  group.add(line);
  return {
    group,
    update(t: number, on: boolean) {
      line.position.y = eyeHeightAt(t);
      line.visible = on;
    },
  };
}
