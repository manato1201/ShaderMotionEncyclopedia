/* 砕ける波頭の泡(Three.js)
   波面の砕け具合(クレストの高さと急峻さ)から泡生成ポテンシャルを作り、流れで運ばれて残る泡にする芯。
   update(t, on) の t は秒、on=false が比較の off。ループ 4s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type WhitewaterPotentialFoamGeneration = { group: THREE.Group; update(t: number, on: boolean): void };

export function createWhitewaterPotentialFoamGeneration(): WhitewaterPotentialFoamGeneration {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(4.4, 3.0, 64, 42);
  const base = (geo.attributes.position as THREE.BufferAttribute).array.slice();
  const sea = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: "#17708c", roughness: 0.4, flatShading: true }));
  sea.rotation.x = -Math.PI / 2;
  const foamGeo = new THREE.BufferGeometry();
  const foamPos = new Float32Array(420 * 3);
  foamGeo.setAttribute("position", new THREE.BufferAttribute(foamPos, 3));
  const foamMat = new THREE.PointsMaterial({ color: "#f4fbff", size: 0.075, transparent: true, opacity: 0.95 });
  const foam = new THREE.Points(foamGeo, foamMat);
  group.add(sea, foam);
  const height = (x: number, y: number, ph: number) =>
    Math.sin((x * 0.85 + y * 0.35 - ph * 2) * TAU) * 0.20
    + Math.sin((x * 1.45 - y * 0.6 - ph * 3) * TAU + 1.7) * 0.10;
  return { group, update(t, on) {
    const ph = phase(t);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      pos.setZ(v, height(base[v * 3]!, base[v * 3 + 1]!, ph));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    // クレストが急峻な場所(砕け具合の大きい所)へ泡を出す
    let n = 0;
    for (let k = 0; k < 420; k++) {
      const x = -2.1 + (k % 42) * 0.1; const y = -1.4 + Math.floor(k / 42) * 0.3;
      const h = height(x, y, ph);
      const steep = Math.abs(height(x + 0.08, y, ph) - h) / 0.08;
      const potential = h > 0.16 && steep > 0.55;
      foamPos[n * 3] = x; foamPos[n * 3 + 1] = h + 0.05; foamPos[n * 3 + 2] = -y;
      if (potential) n++;
    }
    foamGeo.setDrawRange(0, on ? n : 0);
    (foamGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  } };
}
