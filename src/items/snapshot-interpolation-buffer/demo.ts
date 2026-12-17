/* スナップショット補間バッファ(遅延と滑らかさの交換)。比較の off は「到着のたびに跳ぶ表示」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSnapshotInterpolationBuffer } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "snapshot-interpolation-buffer",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSnapshotInterpolationBuffer();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "スナップショット補間バッファ", kind: "timeline", off: "到着のたび跳ぶ表示", on: "遅らせ滑らかに接続", note: "遅延バッファ内で補間", seed: 452 }, [-1.55, 2.15, 1.35], -0.35).scale.setScalar(0.55);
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
          tag: on ? "遅らせて滑らかにつなぐ" : "到着のたびに跳ぶ表示",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 86 · freq 7 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
