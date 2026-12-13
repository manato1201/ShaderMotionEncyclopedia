/* 渦巻きの順番(外周から中心へ)。比較の off は「全部いっせいに上下する」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createSpiralDelayOrder, delay01, type SpiralDelayOrder } from "./three";
import type { Demo } from "../../demos/types";

const P: SpiralDelayOrder = { cols: 7, rows: 7, spacing: 0.46, loop: 6, start: 0.4, spread: 2.6, duration: 1, reset: 4.7 };

const demo: Demo = {
  id: "spiral-delay-order",
  still: 2.2,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.3, 1, 0.3, 2, 0.03);
    geo.translate(0, 0.5, 0);
    const array = createSpiralDelayOrder(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.amber });
    S.scene.add(array.group);
    const base = S.props.block(3.76, 0.07, 3.76, S.mat.matte("ink"));
    base.position.y = -0.07;
    S.scene.add(base);
    S.scene.add(S.props.mark(1.63, "amber"));
    // 渦巻きの道筋(次にどこへ進むかの予告)
    const pathCells: { col: number; row: number; d: number }[] = [];
    for (let row = 0; row < P.rows; row++)
      for (let col = 0; col < P.cols; col++)
        pathCells.push({ col, row, d: delay01(P, col, row) });
    pathCells.sort((a, b) => a.d - b.d);
    const pathGeo = new THREE.BufferGeometry().setFromPoints(
      pathCells.map((c) => new THREE.Vector3((c.col - (P.cols - 1) / 2) * P.spacing, 0.015, (c.row - (P.rows - 1) / 2) * P.spacing)),
    );
    S.scene.add(new THREE.Line(pathGeo, S.mat.line("amber", 0.55)));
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
          tag: on ? "外周から渦巻きに遅らせる" : "全部いっせいに上下する",
          lines: [
            on ? "遅れ = 渦巻きの順番 / 48 × 2.6s" : "遅れ 0s · 全部そろう",
            `動いている数 ${active} / 49 · 山の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
