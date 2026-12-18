/* タップ起点の波紋(Three.js)
   芯の計算: 起点からの距離に応じた遅延で反応を広げる。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type CausalOriginEmanation = { group: THREE.Group; update(t: number, on: boolean): void };

export function createCausalOriginEmanation(): CausalOriginEmanation {
  const group = new THREE.Group();
  const dots: THREE.Mesh[] = [];
  const geo = new THREE.SphereGeometry(0.09, 16, 12);
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 11; x++) {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#5a6b82", roughness: 0.5 }));
      m.position.set(-2.5 + x * 0.5, 0.5 + y * 0.42, 0);
      group.add(m);
      dots.push(m);
    }
  }
  const originMark = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.19, 32),
    new THREE.MeshBasicMaterial({ color: "#ffcf5c", side: THREE.DoubleSide }),
  );
  group.add(originMark);
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      const localPh = (ph * 2) % 1;
      const origin = new THREE.Vector3(ph < 0.5 ? -1.5 : 1.5, 1.55, 0.05);
      originMark.position.copy(origin);
      originMark.visible = on;
      for (const m of dots) {
        const dist = m.position.distanceTo(origin);
        const delay = on ? dist * 0.22 : 0;
        const react = Math.exp(-(((localPh - delay) * 5) ** 2));
        const s = 0.75 + react * 1.15;
        m.scale.setScalar(s);
        (m.material as THREE.MeshStandardMaterial).color.setRGB(
          0.35 + react * 0.65, 0.42 + react * 0.30, 0.51 - react * 0.32,
        );
      }
    },
  };
}
