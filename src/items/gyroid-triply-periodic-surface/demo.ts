/* ジャイロイド格子。周期構造のブロックが台座の上で回る。
   比較の off は「中身の詰まった塊」、on は「穴の続く格子」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createGyroid } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gyroid-triply-periodic-surface",
  still: 1.8,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.25, 0), shadowExtent: 5 });
    const subject = createGyroid();
    S.scene.add(subject.group);

    S.camera.fov = 35;
    S.camera.position.set(1.6, 2.3, 4.9);
    S.target.set(0, 1.22, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = (((t / LOOP) % 1) + 1) % 1;
        return {
          tag: on ? "穴の続く格子ブロック" : "中身の詰まった塊",
          lines: [
            `t ${fmt.sec(ph * LOOP)} / ${LOOP}s · 回転 ${fmt.deg(ph * 360)}`,
            on ? `1 辺 3 周期 · ${subject.state.triangles.toLocaleString()} 三角形` : "同じ外形で中身だけ違う",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
