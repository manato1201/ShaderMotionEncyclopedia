/* 向きの波(棒を斜めに回す)。比較の off は「全部いっせいに回す」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createRotateWaveGrid, type RotateWaveGrid } from "./three";
import type { Demo } from "../../demos/types";

const P: RotateWaveGrid = { cols: 7, rows: 5, spacing: 0.52, loop: 6, start: 0.4, spread: 2.2, duration: 0.9, reset: 4.7 };

const demo: Demo = {
  id: "rotate-wave-grid",
  still: 2.1,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.62, 0.14, 0.14, 2, 0.04);
    const array = createRotateWaveGrid(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.teal });
    S.scene.add(array.group);
    const base = S.props.block(4.12, 0.07, 3.08, S.mat.matte("ink"));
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
          tag: on ? "斜めの順番で回す" : "全部いっせいに回す",
          lines: [
            on ? "遅れ = (列 + 行) / 10 × 2.2s、角度 = 進み具合 × 90°" : "遅れ 0s · 全部そろう",
            `始まった数 ${active} / 35 · 進行の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
