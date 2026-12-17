/* 切り返しで会話を組み立てる。比較の off は「一人だけが映り続ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createShotReverseShot } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "shot-reverse-shot",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createShotReverseShot();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "切り返しで会話を組み立てる", kind: "split", off: "一人だけ映り続ける", on: "二人交互・視線合う", note: "視線軸を挟んで切返し", seed: 438 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "二人が交互に映り視線が合う" : "一人だけが映り続ける",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 28 · freq 4 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
