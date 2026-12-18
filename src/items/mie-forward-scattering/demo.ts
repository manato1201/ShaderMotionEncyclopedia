/* 雲の白さと太陽の暈(ミー散乱)。体積雲をレイマーチングで描き、
   前方散乱(g=0.82)で太陽側の縁と暈を光らせる。off は等方散乱。 */
import * as THREE from "three";
import { cloudStepsLabel } from "../../kit/clouds";
import { fmt } from "../../kit/hud";
import type { Demo } from "../../demos/types";
import { G, LOOP, createMieForwardScattering, phaseHG } from "./three";

const demo: Demo = {
  id: "mie-forward-scattering",
  still: 1.5,
  setup(S) {
    S.studio({ floor: "none", env: 0, focus: new THREE.Vector3(0, 3, -4) });
    const subject = createMieForwardScattering();
    for (const m of subject.materials) S.track(m);
    S.scene.add(subject.group);
    S.camera.fov = 34;
    S.camera.position.set(0, 3.1, 6.0);
    S.target.set(0.3, 3.55, -4);
    const u = subject.uniforms;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const g = on ? (u.uG!.value as number) : 0;
        return {
          tag: on ? "白い雲と太陽の暈" : "青灰色の雲・暈なし",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${cloudStepsLabel}`,
            `g ${fmt.num(g)} · 太陽方向の位相 ${fmt.num(phaseHG(0.95, g), 3)} · 水滴が光を前方へ散らす`,
          ],
        };
      },
      uniforms: [
        {
          key: "uG", label: "前方散乱の強さ g", min: 0, max: 0.9, step: 0.01,
          value: G, digits: 2, apply: (v) => (u.uG!.value = v),
        },
      ],
    };
  },
};
export default demo;
