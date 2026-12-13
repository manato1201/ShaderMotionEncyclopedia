/* 列の滝(列ごとに落ちて積む)。比較の off は「全部いっせいに落ちる」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createColumnCascade, type ColumnCascade } from "./three";
import type { Demo } from "../../demos/types";

const P: ColumnCascade = { cols: 7, rows: 5, spacing: 0.48, loop: 6, start: 0.4, spread: 2.2, duration: 0.9, reset: 4.7 };

const demo: Demo = {
  id: "column-cascade",
  still: 2.2,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.4, 0.4, 0.18, 2, 0.03);
    const array = createColumnCascade(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.teal });
    S.scene.add(array.group);
    const back = S.props.block(3.88, 3.22, 0.08, S.mat.matte("ink"));
    back.position.set(0, -0.05, -0.42);
    S.scene.add(back);
    S.camera.fov = 36;
    S.camera.position.set(1.6, 2.0, 6.4);
    S.target.set(0, 1.51, 0);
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
          tag: on ? "左の列から順に落とす" : "全部いっせいに落ちる",
          lines: [
            on ? "遅れ = (列 / 6 × 0.85 + 上からの段 / 4 × 0.15) × 2.2s" : "遅れ 0s · 全部そろう",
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
