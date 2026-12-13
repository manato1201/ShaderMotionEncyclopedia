// 霞の層を重ねて奥行きを作る(Three.js)
// 半透明の霞の面を奥行き方向に何枚も重ねると、奥の物ほど霞を多く通って淡くなる。連続した霧と違い、層の枚数がそのまま距離の段階になる。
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
export const LAYER_ALPHA = 0.16;
export const LAYER_STEP = 2.5;
/** n 枚の層を通ったあとの透過率 */
export function transmittance(n: number): number {
  return Math.pow(1 - LAYER_ALPHA, n);
}
export function createHazeLayers() {
  const group = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    for (const x of [-1.9, 1.9]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.0, 0.36), mat(k === 0 ? "#9a8cff" : "#e4dfd6", 0.55));
      col.position.set(x, 1.5, -k * LAYER_STEP);
      col.castShadow = col.receiveShadow = true;
      group.add(col);
    }
  }
  const sheets: THREE.Mesh[] = [];
  for (let i = 0; i < LAYERS; i++) {
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 3.6),
      new THREE.MeshBasicMaterial({ color: "#aebfe0", transparent: true, opacity: LAYER_ALPHA, depthWrite: false, side: THREE.DoubleSide }),
    );
    sheet.position.set(0, 1.7, -(i + 0.5) * LAYER_STEP);
    group.add(sheet);
    sheets.push(sheet);
  }
  return {
    group,
    update(_t: number, on: boolean) {
      for (const s of sheets) s.visible = on;
    },
  };
}
