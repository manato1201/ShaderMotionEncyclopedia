/* 大きさの波(中心から膨らむ)。比較の off は「全部いっせいに膨らむ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createScaleWaveGrid, type ScaleWaveGrid } from "./three";
import type { Demo } from "../../demos/types";

const P: ScaleWaveGrid = { cols: 9, rows: 7, spacing: 0.42, loop: 6, start: 0.4, spread: 2.2, duration: 1.2, reset: 4.7 };

const demo: Demo = {
  id: "scale-wave-grid",
  still: 2.1,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new THREE.SphereGeometry(0.16, 24, 18);
    const array = createScaleWaveGrid(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.violet });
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
          tag: on ? "中心に近い順に膨らむ" : "全部いっせいに膨らむ",
          lines: [
            on ? "遅れ = 中心からの距離 / 最大距離 × 2.2s、倍率 = 0.55 + 0.95 × 山" : "遅れ 0s · 全部そろう",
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
