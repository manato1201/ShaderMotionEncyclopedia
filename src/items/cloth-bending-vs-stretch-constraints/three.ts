// 垂れる布の曲げ拘束(Three.js)
// 物干し竿から垂れるカーテン。伸縮はどちらも保たれるが、
// on(曲げ拘束あり)は折れ目がなめらかな波になり、
// off(曲げ拘束なし)は鋭く折れてくしゃっと潰れる。
// 揺れは整数周期で、ループの頭と尻が一致する。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 8;
export const CLOTH_W = 2.3;
export const CLOTH_H = 1.75;
const SEG_X = 36;
const SEG_Y = 26;

export type ClothState = { foldAmp: number; sway: number; sharpness: string };
export function clothState(t: number, on: boolean): ClothState {
  const sway = Math.sin(phase(t, LOOP) * TAU * 2);
  return {
    foldAmp: on ? 0.17 : 0.24,
    sway,
    sharpness: on ? "なめらかな波" : "鋭い折れ目",
  };
}

function stripeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e8e2d4";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "#b5543f" : "#d8cfba";
    g.fillRect(i * 32, 0, 16, 256);
  }
  g.fillStyle = "rgba(90,60,40,0.25)";
  g.fillRect(0, 232, 256, 24);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createHangingCloth() {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(CLOTH_W, CLOTH_H, SEG_X, SEG_Y);
  const base = (geo.getAttribute("position").array as Float32Array).slice();
  const cloth = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: stripeTexture(), roughness: 0.9, side: THREE.DoubleSide,
    }),
  );
  cloth.castShadow = cloth.receiveShadow = true;
  group.add(cloth);

  const tri = (x: number) => 2 * Math.abs(2 * (x - Math.floor(x + 0.5))) - 1; // -1..1 の三角波
  return {
    group,
    update(t: number, on: boolean) {
      const ph = phase(t, LOOP);
      const gust = 0.6 + 0.4 * Math.sin(ph * TAU * 2);
      const pos = geo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3]!, by = base[i * 3 + 1]!;
        const v = 0.5 - by / CLOTH_H; // 0=上端(固定) 1=裾
        const sway = Math.sin(ph * TAU * 2 - v * 1.6) * 0.13 * v * gust;
        let z: number, lift = 0, squeeze: number;
        if (on) {
          // 曲げ拘束: 正弦のなめらかな縦波。裾ほど大きく揺れる
          z = Math.sin(bx * 6.2 + ph * TAU * 1) * 0.17 * v + sway;
          squeeze = 1 - 0.05 * v;
        } else {
          // 曲げ拘束なし: 三角波の鋭い折れ目+裾が不揃いに持ち上がる
          const f = tri(bx * 2.6 + 0.13);
          z = f * 0.24 * v + sway * 0.6;
          lift = Math.abs(f) * 0.22 * v * v;
          squeeze = 1 - 0.14 * v;
        }
        pos.setXYZ(i, bx * squeeze + sway * 0.4, by + lift, z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
