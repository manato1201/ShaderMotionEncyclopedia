/* 室内に合う環境反射(Three.js)
   芯の計算: 反射方向を部屋の箱(AABB)まで伸ばして交点を求めるボックス投影。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type BoxProjectedEnvProbe = { group: THREE.Group; update(t: number, on: boolean): void };

const BOX_MIN = new THREE.Vector3(-4.5, 0, -3.2);
const BOX_MAX = new THREE.Vector3(4.5, 3.8, 4.6);

/** ボックス投影: プローブ位置から反射方向へ伸ばし、箱との交点を求める */
export function boxProject(origin: THREE.Vector3, dir: THREE.Vector3): THREE.Vector3 {
  const inv = new THREE.Vector3(1 / dir.x, 1 / dir.y, 1 / dir.z);
  const t0 = BOX_MIN.clone().sub(origin).multiply(inv);
  const t1 = BOX_MAX.clone().sub(origin).multiply(inv);
  const tFar = Math.min(Math.max(t0.x, t1.x), Math.max(t0.y, t1.y), Math.max(t0.z, t1.z));
  return origin.clone().addScaledVector(dir, tFar);
}

export function createBoxProjectedEnvProbe(): BoxProjectedEnvProbe {
  const group = new THREE.Group();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(9, 3.8, 7.8),
    new THREE.MeshStandardMaterial({ color: "#b8a888", roughness: 0.95, side: THREE.BackSide }),
  );
  room.position.set(0, 1.9, 0.7);
  group.add(room);
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 40, 28),
    new THREE.MeshStandardMaterial({ color: "#d8dde2", roughness: 0.12, metalness: 0.95 }),
  );
  sphere.position.y = 1.4;
  group.add(sphere);
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 14),
    new THREE.MeshBasicMaterial({ color: "#ffcf5c" }),
  );
  group.add(marker);
  const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: "#ffcf5c" }));
  group.add(line);
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      const tri = pingpong(ph);
      sphere.position.x = -1.35 + tri * 2.7;
      // 視線を球面で反射した方向(代表の1本)
      const n = new THREE.Vector3(Math.sin(ph * TAU) * 0.7, 0.35, 0.85).normalize();
      const view = new THREE.Vector3(0, 0, -1);
      const refl = view.clone().addScaledVector(n, -2 * view.dot(n)).normalize();
      const origin = sphere.position.clone();
      // on: 箱の壁との交点 / off: 方向だけを遠方へ伸ばした点(無限遠環境)
      const hit = on ? boxProject(origin, refl) : origin.clone().addScaledVector(refl, 9);
      marker.position.copy(hit);
      const pos = lineGeo.attributes.position as THREE.BufferAttribute;
      pos.setXYZ(0, origin.x, origin.y, origin.z);
      pos.setXYZ(1, hit.x, hit.y, hit.z);
      pos.needsUpdate = true;
    },
  };
}
