/* 雲の被覆率リマップ。比較の off は「閾値だけでは濃さも一緒に変わる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCloudCoverageDensityRemap } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "cloud-coverage-density-remap",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "雲の被覆率リマップ", kind: "curve", off: "閾値で濃さ変化", on: "上限密度維持", note: "remap (d-c)/(1-c)", seed: 88 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createCloudCoverageDensityRemap();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "量を変えても密度の上限が保たれる" : "閾値だけでは濃さも一緒に変わる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 39 · freq 9 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
