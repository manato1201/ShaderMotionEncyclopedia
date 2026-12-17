/* サーフェスキャッシュと距離場追跡。比較の off は「近くの面からの光なし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSurfaceCacheDistanceTrace } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "surface-cache-distance-trace",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSurfaceCacheDistanceTrace();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "面キャッシュ+距離追跡", kind: "grid", off: "近面の光なし", on: "キャッシュ色移り", note: "cache + SDF trace", seed: 480 }, [-1.95, 2.2, 0.25], 0.3).scale.setScalar(0.78);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "キャッシュから届く色移り" : "近くの面からの光なし",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 26 · freq 9 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
