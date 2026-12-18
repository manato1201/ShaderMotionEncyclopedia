/* 雲のパウダー効果。太陽を背にした体積雲で、薄い縁が暗く落ちて
   毛羽立ちの立体感が出るかどうかを見る。off は縁まで一様に明るい。 */
import * as THREE from "three";
import { cloudStepsLabel } from "../../kit/clouds";
import { fmt } from "../../kit/hud";
import type { Demo } from "../../demos/types";
import { LOOP, createPowderCloud } from "./three";

const demo: Demo = {
  id: "powder-effect-cloud-occlusion",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "none", env: 0, focus: new THREE.Vector3(0, 3.2, -4) });
    const subject = createPowderCloud();
    for (const m of subject.materials) S.track(m);
    S.scene.add(subject.group);
    S.camera.fov = 34;
    S.camera.position.set(0, 3.05, 6.1);
    S.target.set(0.2, 3.5, -4);
    const u = subject.uniforms;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "太陽と反対の縁が暗く落ち中心が明るい" : "縁まで一様に明るい",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${cloudStepsLabel}`,
            on
              ? `パウダー項(塊の外側を暗く)· 強さ ${fmt.num(u.uPowder!.value as number)}`
              : "パウダー項なし",
          ],
        };
      },
      uniforms: [
        {
          key: "uPowder", label: "縁の暗さ", min: 0, max: 1.6, step: 0.02,
          value: 1, digits: 2, apply: (v) => (u.uPowder!.value = v),
        },
      ],
    };
  },
};
export default demo;
