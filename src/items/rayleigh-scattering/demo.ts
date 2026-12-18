/* 青空と夕日(レイリー散乱)。太陽の高さで空と雲と遠景の色が
   青から赤へ移る(on)。off は太陽が沈んでも昼の色のまま。 */
import * as THREE from "three";
import { cloudStepsLabel } from "../../kit/clouds";
import { fmt } from "../../kit/hud";
import type { Demo } from "../../demos/types";
import {
  LOOP, blueTransmittance, createRayleighScene, sunElevationDeg,
} from "./three";

const demo: Demo = {
  id: "rayleigh-scattering",
  still: 2.6,
  setup(S) {
    S.studio({ floor: "none", env: 0, focus: new THREE.Vector3(0, 3, -9) });
    const subject = createRayleighScene();
    for (const m of subject.materials) S.track(m);
    S.scene.add(subject.group);
    S.camera.fov = 36;
    S.camera.position.set(0, 3.2, 7.0);
    S.target.set(-0.4, 3.2, -10);
    const u = subject.uniforms;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const elev = sunElevationDeg(t);
        const beta = u.uBetaScale!.value as number;
        return {
          tag: on ? "青空から夕焼けへ色が移る" : "太陽が沈んでも空の色が変わらない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${cloudStepsLabel}`,
            on
              ? `太陽の仰角 ${fmt.deg(elev)} · 青の透過率 ${fmt.pct(blueTransmittance(t, beta))} · beta は波長の4乗に反比例`
              : `太陽の仰角 ${fmt.deg(elev)} · 色は昼のまま固定`,
          ],
        };
      },
      uniforms: [
        {
          key: "uBetaScale", label: "散乱係数の倍率", min: 0.4, max: 2, step: 0.02,
          value: 1, digits: 2, apply: (v) => (u.uBetaScale!.value = v),
        },
      ],
    };
  },
};
export default demo;
