/* 市松の順番(2色で交互に遅らせる)。比較の off は「色を無視していっせいに浮く」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";

import { amountAt, createCheckerDelayOrder, type CheckerDelayOrder } from "./three";
import type { Demo } from "../../demos/types";

const P: CheckerDelayOrder = { cols: 8, rows: 6, spacing: 0.44, loop: 6, start: 0.4, spread: 1.6, duration: 1.3, reset: 4.7 };

const demo: Demo = {
  id: "checker-delay-order",
  still: 2.6,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.36, 0.12, 0.36, 2, 0.03);
    const array = createCheckerDelayOrder(P, geo, { base: S.mat.ceramic("bone"), accent: S.mat.ceramic("graphite") });
    S.scene.add(array.group);
    const base = S.props.block(4.08, 0.07, 3.2, S.mat.matte("ink"));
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
          tag: on ? "色ごとに 1.6s ずらす" : "色を無視していっせいに浮く",
          lines: [
            on ? "遅れ = ((列 + 行) % 2) × 1.6s" : "遅れ 0s · 全部そろう",
            `動いている数 ${active} / 48 · 山の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
