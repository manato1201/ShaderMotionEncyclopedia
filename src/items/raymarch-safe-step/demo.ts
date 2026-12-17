/* 歩幅の安全率と行き過ぎ。比較の off は「距離をそのまま進んで薄部を見落とす」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRaymarchSafeStep } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "raymarch-safe-step",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createRaymarchSafeStep();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "歩幅の安全率と行き過ぎ", kind: "path", off: "距離そのまま薄部見落し", on: "安全率で捉える", note: "step=0.5×SDF距離", seed: 389 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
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
          tag: on ? "安全率で薄部を捉える" : "距離をそのまま進んで薄部を見落とす",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 14 · freq 3 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
