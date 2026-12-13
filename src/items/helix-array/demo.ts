/* 二重らせんの並び(位相で回す)。比較の off は「2 列の直線に並べる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";

import { amountAt, createHelixArray, type HelixArray } from "./three";
import type { Demo } from "../../demos/types";

const P: HelixArray = { cols: 24, rows: 2, spacing: 0.16, loop: 8, start: 0.4, spread: 2.3, duration: 0.9, reset: 4.7 };

const demo: Demo = {
  id: "helix-array",
  still: 2,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new THREE.SphereGeometry(0.11, 24, 18);
    const array = createHelixArray(P, geo, { base: S.mat.ceramic("bone"), accent: S.mat.ceramic("teal"), rung: S.mat.metal("stone") });
    S.scene.add(array.group);
    S.scene.add(S.props.mark(1.15, "teal"));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.9, 8), S.mat.metal("graphite"));
    pole.position.y = 1.45;
    S.scene.add(pole);
    S.camera.fov = 36;
    S.camera.position.set(4.0, 2.7, 4.9);
    S.target.set(0, 1.5, 0);
    return {
      update(t, on) {
        array.update(t, on);
      },
      hud(t, on) {
        
        return {
          tag: on ? "二重らせんに並べて回す" : "2 列の直線に並べる",
          lines: [
            on ? "角度 = 段 / 23 × 720° + 時刻 / 8s × 360°" : "直線 2 列 · 段間隔 0.16",
            on ? `回転 ${fmt.deg(amountAt(P, 0, 0, 0, 0, t, on) * 360)} · 48 個` : "回転 0° · 48 個",
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
