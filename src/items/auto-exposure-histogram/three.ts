/* 自動露出(明暗への追従)(Three.js)
   芯の計算: 輝度分布の代表値から露出を決め遅れて追従させる。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type AutoExposureHistogram = { group: THREE.Group; update(t: number, on: boolean): void };

/** 明部34%・暗部66%の2山分布の対数平均から露出倍率を求める */
export function exposureFor(sceneEv: number): number {
  const meanLog = 0.34 * (sceneEv + 1.6) + 0.66 * (sceneEv - 1.9);
  return 2 ** (-meanLog);
}

export function createAutoExposureHistogram(): AutoExposureHistogram {
  const group = new THREE.Group();
  const windowMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const roomMat = new THREE.MeshStandardMaterial({ color: "#8a7a66", roughness: 0.9 });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), windowMat);
  win.position.set(-1.7, 1.6, -0.6);
  group.add(win);
  const room = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.4), roomMat);
  room.position.set(1.5, 1.5, -0.6);
  group.add(room);
  const bars: THREE.Mesh[] = [];
  const barGeo = new THREE.BoxGeometry(0.16, 1, 0.08);
  barGeo.translate(0, 0.5, 0);
  for (let i = 0; i < 16; i++) {
    const b = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: "#f2c14e" }));
    b.position.set(-2.4 + i * 0.32, 0.05, 0.6);
    group.add(b);
    bars.push(b);
  }
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      const sceneEv = -1.8 + pingpong(ph) * 4.0;
      const lagEv = -1.8 + pingpong(phase(t - LOOP * 0.045)) * 4.0;
      const exposure = on ? exposureFor(lagEv) : 1;
      const bright = Math.min(2 ** (sceneEv + 1.6) * exposure * 0.55, 1.6);
      const dark = Math.min(2 ** (sceneEv - 1.9) * exposure * 0.55, 1.6);
      windowMat.color.setScalar(bright);
      roomMat.color.setRGB(0.54 * dark * 2.2, 0.48 * dark * 2.2, 0.40 * dark * 2.2);
      for (let i = 0; i < bars.length; i++) {
        const binCenter = -3 + i * 0.4;
        const hist =
          0.34 * Math.exp(-(((binCenter - (sceneEv + 1.6)) * 1.8) ** 2)) +
          0.66 * Math.exp(-(((binCenter - (sceneEv - 1.9)) * 1.8) ** 2));
        bars[i]!.scale.y = 0.08 + hist * 1.1;
      }
    },
  };
}
