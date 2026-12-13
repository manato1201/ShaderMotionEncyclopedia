/* 跳ねる波(点が列ごとに跳ぶ)。比較の off は「全部いっせいに跳ねる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";

import { amountAt, createBounceWaveDots, type BounceWaveDots } from "./three";
import type { Demo } from "../../demos/types";

const P: BounceWaveDots = { cols: 11, rows: 4, spacing: 0.36, loop: 6, start: 0.4, spread: 2, duration: 0.85, reset: 4.7 };

const demo: Demo = {
  id: "bounce-wave-dots",
  still: 1.9,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new THREE.SphereGeometry(0.14, 24, 18);
    const array = createBounceWaveDots(P, geo, { make: () => S.mat.ceramic("stone"), base: PALETTE.stone, accent: PALETTE.amber });
    S.scene.add(array.group);
    const base = S.props.block(4.6, 0.07, 2.44, S.mat.matte("ink"));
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
          tag: on ? "左の列から順に跳ねる" : "全部いっせいに跳ねる",
          lines: [
            on ? "遅れ = 列 / 10 × 2.0s、高さ = 0.85 × 4u(1 − u)" : "遅れ 0s · 全部そろう",
            `動いている数 ${active} / 44 · 山の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
