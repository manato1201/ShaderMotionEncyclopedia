/* 雲の白さと太陽の暈(ミー散乱)(Three.js)
   Henyey-Greenstein位相関数で前方散乱の暈の強さを求め、雲の白さに反映する最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const G = 0.85;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** Henyey-Greenstein位相関数(前方散乱の山) */
export function phaseHG(cosTheta: number, g: number): number {
  const d = 1 + g * g - 2 * g * cosTheta;
  return (1 - g * g) / (4 * Math.PI * Math.pow(Math.max(d, 1e-4), 1.5));
}

export type MieForwardScattering = { group: THREE.Group; update(t: number, on: boolean): void };

export function createMieForwardScattering(): MieForwardScattering {
  const group = new THREE.Group();
  const sunPos = new THREE.Vector3(-1.6, 2.5, -2.5);
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 14),
    new THREE.MeshBasicMaterial({ color: "#fff3c4" }),
  );
  sun.position.copy(sunPos);
  group.add(sun);
  const haloMat = new THREE.MeshBasicMaterial({
    color: "#ffe9b0", transparent: true, opacity: 0.5, depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40), haloMat);
  halo.position.copy(sunPos).z -= 0.05;
  group.add(halo);
  const cloudMats: THREE.MeshStandardMaterial[] = [];
  const cloudPos: [number, number, number, number][] = [
    [-1.9, 1.5, -1.8, 0.85], [-0.4, 1.9, -2.2, 1.1], [1.2, 1.6, -1.6, 0.9],
    [2.2, 2.2, -2.4, 0.75], [0.3, 1.25, -1.2, 0.65],
  ];
  for (const [x, y, z, s] of cloudPos) {
    const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
    cloudMats.push(mat);
    const cloud = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.34 * s, 18, 12), mat);
      puff.position.set((k - 2) * 0.34 * s, Math.sin(k * 2.1) * 0.10 * s, 0);
      puff.scale.y = 0.62;
      cloud.add(puff);
    }
    cloud.position.set(x, y, z);
    group.add(cloud);
  }
  const white = new THREE.Color("#f7f9fb");
  const grey = new THREE.Color("#7d8fa3");
  return {
    group,
    update(t, on) {
      const g = on ? G : 0;
      // 視線方向(カメラは原点側)とのなす角で暈の強さを決める
      const cosTheta = 0.92 + 0.05 * Math.sin(phase(t) * TAU);
      const haloI = phaseHG(cosTheta, g);
      haloMat.opacity = on ? Math.min(0.85, haloI * 0.55) : 0.04;
      const k = on ? 1 : 0;
      for (const m of cloudMats) m.color.copy(grey).lerp(white, k);
    },
  };
}
