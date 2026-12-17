/* 筋肉の収縮と断面積(体積保存モデル)。比較の off は「長さだけ縮む上腕」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createMuscleActivationBulge } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "muscle-activation-bulge",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMuscleActivationBulge();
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
          tag: on ? "断面積が増えて体積を保つ上腕" : "長さだけ縮む上腕",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 83 · freq 10 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
