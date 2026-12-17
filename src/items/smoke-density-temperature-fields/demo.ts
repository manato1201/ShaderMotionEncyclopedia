/* 煙の密度場と温度場の分離。比較の off は「一つの場では熱と濃さが混ざる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSmokeDensityTemperatureFields } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "smoke-density-temperature-fields",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSmokeDensityTemperatureFields();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "煙:密度場と温度場", kind: "split", off: "一つの場では熱と濃さが混ざる", on: "場を分けて熱の分布を保つ", note: "rho(x) and T(x) separate", seed: 445 }, [-2.65, 2.30, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "場を分けて熱の分布を保つ" : "一つの場では熱と濃さが混ざる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 60 · freq 4 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
