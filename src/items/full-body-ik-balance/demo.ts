/* 全身IKと重心の釣り合い。比較の off は「腕だけが伸びて体は静止」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createFullBodyIkBalance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "full-body-ik-balance",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createFullBodyIkBalance();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.0, 3.05, 6.7);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "全身IKと重心保持", kind: "path", off: "腕だけ伸びる", on: "全身で重心保持", note: "COM over support base", seed: 186 }, [-2.15, 2.05, -1.0], 0.3).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "全身が重心を保って動く" : "腕だけが伸びて体は静止",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 57 · freq 6 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
