/* 縁から集まる(外側が先に動く)。比較の off は「全部いっせいに集まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createEdgeInConverge, type EdgeInConverge } from "./three";
import type { Demo } from "../../demos/types";

const P: EdgeInConverge = { cols: 9, rows: 7, spacing: 0.38, loop: 6, start: 0.4, spread: 2, duration: 0.9, reset: 4.7 };

const demo: Demo = {
  id: "edge-in-converge",
  still: 2,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new THREE.SphereGeometry(0.13, 24, 18);
    const array = createEdgeInConverge(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.teal });
    S.scene.add(array.group);
    const base = S.props.block(6.26, 0.07, 5.08, S.mat.matte("ink"));
    base.position.y = -0.07;
    S.scene.add(base);
    S.scene.add(S.props.mark(2.29, "teal"));
    S.camera.fov = 36;
    S.camera.position.set(3.7, 3.5, 5.3);
    S.target.set(0, 0.35, 0);
    return {
      update(t, on) {
        array.update(t, on);
      },
      hud(t, on) {
        let active = 0;
        let peak = 0;
        for (let row = 0; row < P.rows; row++) {
          for (let col = 0; col < P.cols; col++) {
            const x = (col - (P.cols - 1) / 2) * P.spacing;
            const z = (row - (P.rows - 1) / 2) * P.spacing;
            const a = amountAt(P, col, row, x, z, t, on);
            if (a > 0.05) active++;
            if (a > peak) peak = a;
          }
        }
        return {
          tag: on ? "外側から順に集まる" : "全部いっせいに集まる",
          lines: [
            on ? "遅れ = (1 − 中心からの距離 / 最大距離) × 2.0s" : "遅れ 0s · 全部そろう",
            `始まった数 ${active} / 63 · 進行の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
