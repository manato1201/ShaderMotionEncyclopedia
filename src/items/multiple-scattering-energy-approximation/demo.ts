/* 雲の多重散乱。夕日の体積雲で、回り込みの光が影側を持ち上げるか
   どうかを見る。off は単一散乱だけで影側が真っ暗に潰れる。 */
import * as THREE from "three";
import { cloudStepsLabel } from "../../kit/clouds";
import { fmt } from "../../kit/hud";
import type { Demo } from "../../demos/types";
import { LOOP, OCTAVES, createMultipleScatteringCloud } from "./three";

const demo: Demo = {
  id: "multiple-scattering-energy-approximation",
  still: 1.2,
  setup(S) {
    S.studio({ floor: "none", env: 0, focus: new THREE.Vector3(0, 3.2, -4) });
    const subject = createMultipleScatteringCloud();
    for (const m of subject.materials) S.track(m);
    S.scene.add(subject.group);
    S.camera.fov = 34;
    S.camera.position.set(0, 3.0, 6.2);
    S.target.set(0.2, 3.4, -4);
    const u = subject.uniforms;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "回り込みで影側が柔らかく明るい" : "単一散乱だけで影側が真っ暗",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${cloudStepsLabel}`,
            on
              ? `散乱 ${OCTAVES} オクターブ · 回り込み ${fmt.num(u.uMultiAmount!.value as number)}`
              : "散乱 1 オクターブ(単一散乱のみ)",
          ],
        };
      },
      uniforms: [
        {
          key: "uMultiAmount", label: "多重散乱の回り込み", min: 0, max: 1.6, step: 0.02,
          value: 1, digits: 2, apply: (v) => (u.uMultiAmount!.value = v),
        },
      ],
    };
  },
};
export default demo;
