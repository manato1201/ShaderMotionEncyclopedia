/* 中心から弾ける(距離で遅らせる)。比較の off は「全部いっせいに広がる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createCenterOutBurst, type CenterOutBurst } from "./three";
import type { Demo } from "../../demos/types";

const P: CenterOutBurst = { cols: 9, rows: 7, spacing: 0.42, loop: 6, start: 0.4, spread: 2, duration: 0.9, reset: 4.7 };

const demo: Demo = {
  id: "center-out-burst",
  still: 2,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    // 面取りした六角の駒(球より向きと高さの変化が読める)
    const hex = new THREE.Shape();
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      if (i === 0) hex.moveTo(Math.cos(a) * 0.12, Math.sin(a) * 0.12);
      else hex.lineTo(Math.cos(a) * 0.12, Math.sin(a) * 0.12);
    }
    const geo = new THREE.ExtrudeGeometry(hex, { depth: 0.16, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.022, bevelSegments: 3 });
    geo.center();
    geo.rotateX(-Math.PI / 2);
    const array = createCenterOutBurst(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.coral });
    S.scene.add(array.group);
    const base = S.props.block(5.89, 0.07, 4.75, S.mat.matte("ink"));
    base.position.y = -0.07;
    S.scene.add(base);
    S.scene.add(S.props.mark(2.13, "coral"));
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
          tag: on ? "中心に近い順に弾ける" : "全部いっせいに広がる",
          lines: [
            on ? "遅れ = 中心からの距離 / 最大距離 × 2.0s" : "遅れ 0s · 全部そろう",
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
