/* 色ガラスの色付き影。ステンドグラスの光が床に色の斑を落とすかどうかを見る。
   比較の off は「黒い影だけ」、on は「透過色に染まる影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createColoredShadows } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "translucent-colored-shadows",
  still: 1.5,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: -48,
      keyElevation: 42,
      keyIntensity: 2.6,
      fogNear: 10,
      fogFar: 28,
      focus: new THREE.Vector3(0, 1.2, -0.3),
      shadowExtent: 7,
    });
    const subject = createColoredShadows();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(2.35, 2.85, 5.1);
    S.target.set(-0.15, 0.85, -0.25);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "透過色に染まる影" : "黒い影だけ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 光の振れ ${fmt.deg(subject.state.swayDeg)}`,
            on ? "色ガラス 6 枚の色が床に落ちる" : "透過色を保存しない影",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
