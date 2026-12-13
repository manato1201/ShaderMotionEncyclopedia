/* めくる波(カードを列ごとに返す)。比較の off は「全部いっせいにめくる」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";

import { amountAt, createFlipWaveCards, type FlipWaveCards } from "./three";
import type { Demo } from "../../demos/types";

const P: FlipWaveCards = { cols: 7, rows: 4, spacing: 0.68, loop: 6, start: 0.4, spread: 2, duration: 0.8, reset: 4.7 };

const demo: Demo = {
  id: "flip-wave-cards",
  still: 1.9,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 54, shadowExtent: 6, focus: new THREE.Vector3(0, 0.4, 0) });
    const geo = new RoundedBoxGeometry(0.52, 0.68, 0.05, 2, 0.02);
    const faceGeo = new THREE.BoxGeometry(0.44, 0.6, 0.012);
    const array = createFlipWaveCards(P, geo, faceGeo, { base: S.mat.ceramic("bone"), accent: S.mat.ceramic("amber") });
    S.scene.add(array.group);
    const back = S.props.block(5.08, 3.76, 0.08, S.mat.matte("ink"));
    back.position.set(0, -0.05, -0.42);
    S.scene.add(back);
    S.camera.fov = 36;
    S.camera.position.set(1.6, 2.0, 6.4);
    S.target.set(0, 1.78, 0);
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
          tag: on ? "左の列から順にめくる" : "全部いっせいにめくる",
          lines: [
            on ? "遅れ = 列 / 6 × 2.0s、角度 = 進み具合 × 180°" : "遅れ 0s · 全部そろう",
            `始まった数 ${active} / 28 · 進行の最大 ${fmt.num(peak)}`,
          ],
        };
      },
      select: [array.group],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, -5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
