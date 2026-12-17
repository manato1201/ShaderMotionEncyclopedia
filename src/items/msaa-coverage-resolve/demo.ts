/* MSAAの被覆率リゾルブ。比較の off は「画素単位で入るか入らないか」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMsaaCoverageResolve } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "msaa-coverage-resolve",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMsaaCoverageResolve();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "MSAA被覆率リゾルブ", kind: "grid", off: "画素単位の有無", on: "被覆率に応じた中間色", note: "被覆率 k/サンプル数", seed: 47 }, [-1.82, 2.38, 2.35], -0.19).scale.setScalar(0.29);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "被覆率に応じた中間色" : "画素単位で入るか入らないか",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 55 · freq 5 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
