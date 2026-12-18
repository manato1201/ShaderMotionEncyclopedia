/* 焼き込みAO(隅と接地部の暗さ)(Three.js)
   遮蔽を頂点色へ焼き込むAOの芯。隅への近さと接地部の接触影から遮蔽率を作り、実行時はアルベドへ掛けるだけ。時間に依存しない。
   update(t, on) の t は秒、on=false が比較の off。ループ 8s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type BakedVertexAo = { group: THREE.Group; update(t: number, on: boolean): void };

export function createBakedVertexAo(): BakedVertexAo {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(1.5, 1.1, 1.5, 6, 5, 6);
  // 遮蔽を頂点色へ焼き込む: 床に近い頂点と隅の頂点ほど暗い
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  for (let k = 0; k < pos.count; k++) {
    const y = pos.getY(k) + 0.55; // 床からの高さ
    const corner = Math.max(Math.abs(pos.getX(k)), Math.abs(pos.getZ(k))) / 0.75;
    const ao = clamp(0.25 + y * 0.75) * (1 - corner * corner * 0.35 * (1 - y));
    colors[k * 3] = ao; colors[k * 3 + 1] = ao; colors[k * 3 + 2] = ao;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const bakedMat = new THREE.MeshStandardMaterial({ color: "#c9b8a3", roughness: 0.8, vertexColors: true });
  const flatMat = new THREE.MeshStandardMaterial({ color: "#c9b8a3", roughness: 0.8 });
  const box = new THREE.Mesh(geo, bakedMat);
  box.position.y = 0.55;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5, 5),
    new THREE.MeshStandardMaterial({ color: "#8a7f70", roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  group.add(box, floor);
  return { group, update(_t, on) {
    box.material = on ? bakedMat : flatMat; // off は遮蔽なしで浮いて見える
  } };
}
