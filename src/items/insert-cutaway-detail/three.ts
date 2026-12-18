/* 挿入画(手元の寄り)(Three.js)
   全景から手元の細部へカットして寄る挿入画の芯。寄り区間だけサンプル座標を時計中心へ拡大し、細部と時刻を読ませる。
   update(t, on) の t は秒、on=false が比較の off。ループ 6s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type InsertCutawayDetail = { group: THREE.Group; update(t: number, on: boolean): void };

export function createInsertCutawayDetail(): InsertCutawayDetail {
  const group = new THREE.Group();
  const room = new THREE.Group();
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.0),
    new THREE.MeshStandardMaterial({ color: "#8a5a3b", roughness: 0.7 }));
  desk.position.y = 0.75;
  const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: "#f4ead5", roughness: 0.4 }));
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0.55, 1.05, 0.25);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.02),
    new THREE.MeshBasicMaterial({ color: "#22223b" }));
  hand.position.set(0.55, 1.12, 0.31);
  const key = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 24),
    new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.3, metalness: 0.7 }));
  key.position.set(-0.35, 0.88, 0.3);
  room.add(desk, clockFace, hand, key);
  group.add(room);
  const smooth = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  return { group, update(t, on) {
    const ph = phase(t);
    hand.rotation.z = -ph * TAU * 2;
    // 挿入画の区間だけ時計へ寄る(拡大+移動)。off は全景のまま
    const insert = on ? smooth(0.38, 0.46, ph) * (1 - smooth(0.70, 0.78, ph)) : 0;
    const zoom = 1 + insert * 2.2;
    room.scale.setScalar(zoom);
    room.position.set(-0.55 * insert * zoom, -1.0 * insert * zoom + 0.0, 0);
  } };
}
