/* HLG伝達関数。比較の off は「一つの曲線で広域を担う」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createHlgHdrTransfer } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "hlg-hdr-transfer",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "HLG伝達関数", kind: "curve", off: "1曲線で広域", on: "√部+対数部接続", note: "E≤1/12:√ 上:log 滑らか接続", seed: 221 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createHlgHdrTransfer();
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
          tag: on ? "ガンマ部と対数部がつながる" : "一つの曲線で広域を担う",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 28 · freq 9 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
