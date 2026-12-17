/* サーフェル放射キャッシュ。比較の off は「面に蓄えのない間接光」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSurfelRadianceCache } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "surfel-radiance-cache",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSurfelRadianceCache();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "サーフェル放射キャッシュ", kind: "distribution", off: "蓄えのない間接光", on: "円盤に蓄えた放射", note: "円盤に放射を蓄積", seed: 72 }, [-1.82, 2.38, 2.35], -0.19).scale.setScalar(0.29);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "円盤に蓄えた放射" : "面に蓄えのない間接光",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 85 · freq 8 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
