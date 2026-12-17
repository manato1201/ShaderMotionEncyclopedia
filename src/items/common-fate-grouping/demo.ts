/* 共通運命によるグループ化。比較の off は「全要素がばらばらに動く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCommonFateGrouping } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "common-fate-grouping",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createCommonFateGrouping();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, {title: "共通運命グループ化", kind: "distribution", off: "ばらばらに動く", on: "群が揃って動く", note: "同速度・同方向=群", seed: 95}, [-3.4, 2.2, -0.9], 0.42);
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
          tag: on ? "同じグループが揃って動く" : "全要素がばらばらに動く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 82 · freq 13 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
