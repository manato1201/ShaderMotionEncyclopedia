/* 雲海。谷を埋めた体積雲の層がゆっくり流れ、峰だけが島になる(on)。
   off は晴れて谷底まで見える。 */
import * as THREE from "three";
import { cloudStepsLabel } from "../../kit/clouds";
import { fmt } from "../../kit/hud";
import type { Demo } from "../../demos/types";
import { FLOW_DISTANCE, LOOP, createCloudSea } from "./three";

const demo: Demo = {
  id: "cloud-sea",
  still: 3.0,
  setup(S) {
    S.studio({ floor: "none", env: 0, focus: new THREE.Vector3(0, 2.2, -10) });
    const subject = createCloudSea();
    for (const m of subject.materials) S.track(m);
    S.scene.add(subject.group);
    S.camera.fov = 36;
    S.camera.position.set(0, 4.4, 7.5);
    S.target.set(0, 2.6, -12);
    const u = subject.uniforms;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "雲が谷を埋め、峰だけが島になる" : "晴れて谷底まで見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${cloudStepsLabel}`,
            on
              ? `雲の濃さ ${fmt.num(u.uSeaAmount!.value as number)} · ${LOOP}s で ${FLOW_DISTANCE} 単位流れて周期で閉じる`
              : "雲なし · 谷底まで見える",
          ],
        };
      },
      uniforms: [
        {
          key: "uSeaAmount", label: "雲海の濃さ", min: 0.2, max: 1.8, step: 0.05,
          value: 1, digits: 2, apply: (v) => (u.uSeaAmount!.value = v),
        },
      ],
    };
  },
};
export default demo;
