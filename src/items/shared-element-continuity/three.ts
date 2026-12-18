/* 共通要素遷移(写真カードがそのまま拡大)(Three.js)
   要素の矩形(位置・大きさ)を補間するFLIP遷移の最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const DURATION = 1.2;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);
const easeIO = (x: number): number => x * x * (3 - 2 * x);

/** 遷移の進み具合(往復) */
export function flipK(t: number): number {
  const ph = phase(t);
  const lt = ph < 0.5 ? ph * LOOP : LOOP - ph * LOOP;
  return easeIO(clamp(lt / DURATION));
}

export type SharedElementContinuity = { group: THREE.Group; update(t: number, on: boolean): void };

export function createSharedElementContinuity(): SharedElementContinuity {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.3),
    new THREE.MeshStandardMaterial({ color: "#20242e", roughness: 0.9 }),
  );
  frame.position.y = 1.25;
  group.add(frame);
  const photoMat = new THREE.MeshStandardMaterial({ color: "#4a90c2", roughness: 0.55, transparent: true });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.72), photoMat);
  photo.position.z = 0.02;
  group.add(photo);
  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(0.16, 24),
    new THREE.MeshBasicMaterial({ color: "#f2c14e", transparent: true }),
  );
  sun.position.z = 0.03;
  group.add(sun);
  const from = { x: -1.05, y: 0.85, w: 0.78 };
  const to = { x: 0.15, y: 1.45, w: 2.02 };
  return {
    group,
    update(t, on) {
      const k = flipK(t);
      if (on) {
        photo.position.x = from.x + (to.x - from.x) * k;
        photo.position.y = from.y + (to.y - from.y) * k;
        const w = from.w + (to.w - from.w) * k;
        photo.scale.set(w, w, 1);
        photoMat.opacity = 1;
        sun.position.x = photo.position.x + w * 0.28;
        sun.position.y = photo.position.y + w * 0.18;
        sun.scale.setScalar(w);
        (sun.material as THREE.MeshBasicMaterial).opacity = 1;
      } else {
        const showFrom = k < 0.5;
        const fade = showFrom ? 1 - k * 2 : k * 2 - 1;
        const r = showFrom ? from : to;
        photo.position.set(r.x, r.y, 0.02);
        photo.scale.set(r.w, r.w, 1);
        photoMat.opacity = fade;
        sun.position.set(r.x + r.w * 0.28, r.y + r.w * 0.18, 0.03);
        sun.scale.setScalar(r.w);
        (sun.material as THREE.MeshBasicMaterial).opacity = fade;
      }
    },
  };
}
