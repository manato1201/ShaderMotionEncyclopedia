/* ばらばらの順番(固定シードの乱数)。比較の off は「全部いっせいに浮く」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createRandomDelayOrder, type RandomDelayOrder } from "./three";
import type { Demo } from "../../demos/types";

const P: RandomDelayOrder = { cols: 8, rows: 6, spacing: 0.44, loop: 6, start: 0.4, spread: 2.4, duration: 1.1, reset: 4.7 };

const demo: Demo = {
  id: "random-delay-order",
  still: 2.1,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.3, 0.3, 0.3, 2, 0.04);
    const array = createRandomDelayOrder(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.coral });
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
          tag: on ? "場所ごとに決めた遅れで浮く" : "全部いっせいに浮く",
          lines: [
            on ? "遅れ = hash(番号 + 1) × 2.4s" : "遅れ 0s · 全部そろう",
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
