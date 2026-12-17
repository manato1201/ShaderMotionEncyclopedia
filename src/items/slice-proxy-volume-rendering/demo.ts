/* スライス重ねによる体積描画。比較の off は「面が少なく層状に見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSliceProxyVolumeRendering } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "slice-proxy-volume-rendering",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSliceProxyVolumeRendering();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "スライス重ねによる体積描画", kind: "layers", off: "面少なく層状に見える", on: "面重ね体積らしく", note: "半透明スライスを重畳", seed: 445 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "面を重ねて体積らしくなる" : "面が少なく層状に見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 48 · freq 9 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
