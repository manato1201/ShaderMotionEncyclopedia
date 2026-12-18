/* 境界のゴム抵抗(Three.js)
   行き過ぎ量にラバーバンド関数を掛け、離すと減衰振動で戻る最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const RESISTANCE = 0.55;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** ラバーバンド関数:引くほど重くなる */
export function rubberBand(overscroll: number, dimension: number): number {
  const x = Math.abs(overscroll);
  return Math.sign(overscroll) * (1 - 1 / ((x * RESISTANCE) / dimension + 1)) * dimension;
}

/** リストのオフセット(引く→離す→減衰振動で戻る) */
export function listOffset(t: number, on: boolean): number {
  const ph = phase(t);
  if (ph < 0.45) {
    const drag = Math.sin((ph / 0.45) * Math.PI * 0.5) * 0.85;
    return on ? rubberBand(drag, 1.6) : 0;
  }
  const lt = (ph - 0.45) * LOOP;
  if (!on) return 0;
  const start = rubberBand(0.85, 1.6);
  return start * Math.exp(-lt * 2.6) * Math.cos(lt * 9.0);
}

export type RubberBandBoundary = { group: THREE.Group; update(t: number, on: boolean): void };

export function createRubberBandBoundary(): RubberBandBoundary {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 2.9),
    new THREE.MeshStandardMaterial({ color: "#20242e", roughness: 0.9 }),
  );
  frame.position.y = 1.3;
  group.add(frame);
  const rows: THREE.Mesh[] = [];
  for (let k = 0; k < 7; k++) {
    const row = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 0.30),
      new THREE.MeshStandardMaterial({ color: k % 2 === 0 ? "#e8ecf2" : "#c9d6e8", roughness: 0.8 }),
    );
    row.position.z = 0.02;
    rows.push(row);
    group.add(row);
  }
  return {
    group,
    update(t, on) {
      const off = listOffset(t, on);
      for (let k = 0; k < rows.length; k++) {
        rows[k]!.position.y = 2.45 - k * 0.38 - off;
      }
    },
  };
}
