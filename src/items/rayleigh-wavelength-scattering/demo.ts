/* レイリー散乱の波長依存。比較の off は「波長によらず同じ散乱」。 */
import * as THREE from "three";
import { addDiagram } from "../../kit/diagram";
import { fmt } from "../../kit/hud";
import { createRayleighWavelengthScattering } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "rayleigh-wavelength-scattering",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createRayleighWavelengthScattering();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "レイリー散乱", kind: "spectrum", off: "波長によらず同じ", on: "短波長ほど強く散る", note: "散乱強度 ∝ 1/λ⁴", seed: 2998 }, [-3.25, 2.2, -1.3], 0.42);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 1.5;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.3));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "短波長ほど強く散る" : "波長によらず同じ散乱",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 72 · freq 13 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
