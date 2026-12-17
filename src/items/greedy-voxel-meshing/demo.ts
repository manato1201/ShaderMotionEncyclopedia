/* ボクセルのグリーディメッシュ化。比較の off は「ボクセルごとの面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createGreedyVoxelMeshing } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "greedy-voxel-meshing",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createGreedyVoxelMeshing();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "グリーディメッシュ化", kind: "grid", off: "ボクセルごとの面", on: "矩形へ統合された面", note: "same plane: merge to quad", seed: 200 }, [-2.65, 2.30, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "矩形へ統合された面" : "ボクセルごとの面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 62 · freq 7 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
