/* 双方向経路追跡。比較の off は「視点側だけの経路」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBidirectionalPathTracing } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "bidirectional-path-tracing",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBidirectionalPathTracing();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "双方向経路追跡", kind: "path", off: "視点側だけの経路", on: "両側からつなぐ", note: "eye経路×light経路", seed: 53 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "両側からつなぐ経路" : "視点側だけの経路",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 54 · freq 15 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
