/* スクリーンスペース反射(SSR)。比較の off は「映り込みが無い」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSsrScreenSpaceReflections } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "ssr-screen-space-reflections",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSsrScreenSpaceReflections();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "SSR:深度を辿る反射", kind: "path", off: "映り込みなし", on: "画面内が映る", note: "march reflected ray", seed: 473 }, [-1.95, 2.2, 0.25], 0.3).scale.setScalar(0.78);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "画面内の物体が映り込む" : "映り込みが無い",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 64 · freq 5 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
