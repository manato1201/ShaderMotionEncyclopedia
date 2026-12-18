/* つながる順に組み上がる橋(Three.js)
   芯の計算: 接続関係の順序で部品を現す。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type TopologicalConnectionReveal = { group: THREE.Group; update(t: number, on: boolean): void };

export function createTopologicalConnectionReveal(): TopologicalConnectionReveal {
  const group = new THREE.Group();
  const parts: { mesh: THREE.Object3D; level: number; baseY: number }[] = [];
  const addPart = (mesh: THREE.Object3D, level: number) => {
    group.add(mesh);
    parts.push({ mesh, level, baseY: mesh.position.y });
  };
  const concrete = new THREE.MeshStandardMaterial({ color: "#8d8a84", roughness: 0.9, transparent: true });
  const steel = new THREE.MeshStandardMaterial({ color: "#b8563e", roughness: 0.5, transparent: true });
  const deckMat = new THREE.MeshStandardMaterial({ color: "#4c5560", roughness: 0.7, transparent: true });
  for (const x of [-2.0, 2.0]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.5, 0.5), concrete);
    pier.position.set(x, 0.75, 0);
    addPart(pier, 0);
  }
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.4, 0.4), steel);
  tower.position.set(0, 2.2, 0);
  addPart(tower, 1);
  const cableMat = new THREE.LineBasicMaterial({ color: "#f0ead8", transparent: true });
  for (const [x2, y1] of [[-3.2, 3.8], [3.2, 3.8], [-2.0, 3.1], [2.0, 3.1]] as const) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, y1, 0),
      new THREE.Vector3(x2, 1.62, 0),
    ]);
    addPart(new THREE.Line(geo, cableMat), 2);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.22, 0.9), deckMat);
  deck.position.set(0, 1.55, 0);
  addPart(deck, 3);
  for (const x of [-2.7, -1.35, 1.35, 2.7]) {
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true }),
    );
    lamp.position.set(x, 1.95, 0);
    addPart(lamp, 4);
  }
  return {
    group,
    update(t, on) {
      const progress = pingpong(phase(t)) * (on ? 5.4 : 1.2);
      for (const part of parts) {
        const reveal = clamp(progress - (on ? part.level : 0));
        part.mesh.visible = reveal > 0.01;
        part.mesh.position.y = part.baseY - (1 - reveal) * 0.35;
        const mat = (part.mesh as THREE.Mesh).material as THREE.Material & { opacity: number };
        if (mat) mat.opacity = reveal;
      }
    },
  };
}
