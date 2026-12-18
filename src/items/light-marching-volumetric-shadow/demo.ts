/* 雲塊の影(体積影)。体積雲の各標本点から太陽へ行進して光の遮りを
   求める(on)。off は遮りなしで内部まで一様に明るく、雲影も消える。 */
import * as THREE from "three";
import { LIGHT_STEPS, cloudStepsLabel } from "../../kit/clouds";
import { fmt } from "../../kit/hud";
import type { Demo } from "../../demos/types";
import { LOOP, createLightMarchingCloud } from "./three";

const demo: Demo = {
  id: "light-marching-volumetric-shadow",
  still: 1.4,
  setup(S) {
    S.studio({ floor: "none", env: 0, focus: new THREE.Vector3(0, 3.2, -4) });
    const subject = createLightMarchingCloud();
    for (const m of subject.materials) S.track(m);
    S.scene.add(subject.group);
    S.camera.fov = 34;
    S.camera.position.set(0, 3.0, 6.2);
    S.target.set(0, 3.4, -4);
    const u = subject.uniforms;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "雲の底と奥が暗く沈む" : "雲の内部まで一様に明るい",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${cloudStepsLabel}`,
            on
              ? `太陽へ ${LIGHT_STEPS} 歩で tau を積分 · 透過率 exp(-tau) · 厚さ倍率 ${fmt.num(u.uTauScale!.value as number)}`
              : "tau = 0 · 遮りなし",
          ],
        };
      },
      uniforms: [
        {
          key: "uTauScale", label: "光学的厚さの倍率", min: 0.4, max: 3.5, step: 0.05,
          value: 1.6, digits: 2, apply: (v) => (u.uTauScale!.value = v),
        },
      ],
    };
  },
};
export default demo;
