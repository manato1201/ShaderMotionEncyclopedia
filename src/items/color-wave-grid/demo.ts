/* 色の波(発光が掃いていく)。比較の off は「全部いっせいに光る」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createColorWaveGrid, type ColorWaveGrid } from "./three";
import type { Demo } from "../../demos/types";

const P: ColorWaveGrid = { cols: 9, rows: 7, spacing: 0.42, loop: 6, start: 0.4, spread: 2.4, duration: 1.3, reset: 4.7 };

const demo: Demo = {
  id: "color-wave-grid",
  still: 2.2,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.36, 0.1, 0.36, 2, 0.03);
    const array = createColorWaveGrid(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.coral });
    S.scene.add(array.group);
    const base = S.props.block(4.36, 0.07, 3.52, S.mat.matte("ink"));
    base.position.y = -0.07;
    S.scene.add(base);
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
          tag: on ? "左から右へ遅らせて光らせる" : "全部いっせいに光る",
          lines: [
            on ? "遅れ = (列 / 8 × 0.75 + 行 / 6 × 0.25) × 2.4s" : "遅れ 0s · 全部そろう",
            `動いている数 ${active} / 63 · 山の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
