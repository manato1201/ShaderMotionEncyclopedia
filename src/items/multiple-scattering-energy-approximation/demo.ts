/* 雲の多重散乱。夕日の雲の影側が持ち上がるかどうかを見る。
   比較の off は「影側が真っ暗」、on は「回り込みで影側が柔らかく明るい」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createMultipleScatteringCloud } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "multiple-scattering-energy-approximation",
  still: 1.2,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: -55,
      keyElevation: 24,
      keyIntensity: 1.6,
      fogNear: 9,
      fogFar: 26,
      focus: new THREE.Vector3(0, 1.9, 0),
    });
    const subject = createMultipleScatteringCloud();
    S.scene.add(subject.group);

    S.camera.fov = 36;
    S.camera.position.set(0.4, 2.1, 6.4);
    S.target.set(0, 1.95, -0.4);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "回り込みで影側が柔らかく明るい" : "単一散乱だけで影側が真っ暗",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 太陽は左手前`,
            on ? "影側に紫がかった回り込み光" : "影側は環境光だけ",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
