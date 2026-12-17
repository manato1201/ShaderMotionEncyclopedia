/* メッシュブーリアンと再三角形化。比較の off は「交わったままの二つの立体」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMeshBooleanRetriangulation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "mesh-boolean-retriangulation",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMeshBooleanRetriangulation();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "メッシュブーリアンと再三角形化", kind: "geometry", off: "交わったままの二立体", on: "交線で割り合成", note: "交線挿入→再三角形化", seed: 291 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "交線で割って合成した立体" : "交わったままの二つの立体",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 52 · freq 3 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
