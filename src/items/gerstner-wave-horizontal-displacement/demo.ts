/* ガースナー波の水平変位と急峻さ。比較の off は「上下だけでは峰が丸い」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createGerstnerWaveHorizontalDisplacement } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "gerstner-wave-horizontal-displacement",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createGerstnerWaveHorizontalDisplacement();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "ガースナー波", kind: "wave", off: "上下だけでは峰が丸い", on: "水平変位で峰が尖る", note: "x += Q*A*cos(kx-wt)", seed: 193 }, [-2.35, 2.05, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "水平変位で峰が尖る" : "上下だけでは峰が丸い",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 88 · freq 16 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
