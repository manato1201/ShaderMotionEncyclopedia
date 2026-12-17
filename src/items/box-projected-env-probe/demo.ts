/* ボックス投影環境プローブ。比較の off は「無限遠とみなす反射」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBoxProjectedEnvProbe } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "box-projected-env-probe",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBoxProjectedEnvProbe();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ボックス投影プローブ", kind: "grid", off: "無限遠とみなす反射", on: "壁位置に合う反射", note: "反射線 ∩ 箱の壁", seed: 12 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "部屋の壁に合う反射" : "無限遠とみなす反射",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 71 · freq 12 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
