/* 腱の弾性エネルギーと反跳。比較の off は「沈み込みのエネルギーが失われる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTendonElasticRecoil } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "tendon-elastic-recoil",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "腱の弾性反跳", kind: "curve", off: "沈込みエネルギー消失", on: "蓄えた分が戻る", note: "弾性E=½kx² 着地で蓄え反跳", seed: 494 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createTendonElasticRecoil();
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
          tag: on ? "蓄えたエネルギーが戻る" : "沈み込みのエネルギーが失われる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 48 · freq 14 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
