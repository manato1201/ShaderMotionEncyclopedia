/* バレットタイム(被写体とカメラの時間分離)。比較の off は「被写体とカメラが同じ時間」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBulletTimeCameraDecoupling } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "bullet-time-camera-decoupling",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "バレットタイム", kind: "cycle", off: "同じ時間", on: "被写体停止・視点巡回", note: "被写体t固定 カメラθだけ進む", seed: 67 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createBulletTimeCameraDecoupling();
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
          tag: on ? "被写体は止まり視点だけ巡る" : "被写体とカメラが同じ時間",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 17 · freq 14 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
