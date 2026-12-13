/* 並走して追う。マネキンが x -3.2..3.2 を周期 6s の sin で往復し、
   on ではカメラも同じ x で並走して対象との相対位置を一定に保つ。
   背景の柱列(z -3)と手前の柱(z 3)が流れる。比較の off は「固定」(カメラ x 0)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyTrackingFollow, cameraXAt, subjectXAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "tracking-follow",
  still: 1.0,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 12,
      fogFar: 36,
      shadowExtent: 10,
      focus: new THREE.Vector3(0, 0, -1),
    });
    // 主役と、その足元の印(対象と一緒に動く)
    const fig = S.props.figure("bone");
    const mark = S.props.mark(0.55, "amber");
    S.scene.add(fig, mark);

    // 背景の柱列(z -3): 並走するとゆっくり流れる
    for (let x = -7.2; x <= 7.21; x += 1.8) {
      const c = S.props.column(3.2);
      c.position.set(x, 0, -3);
      S.scene.add(c);
    }
    // 手前の柱(z 3): 並走すると速く大きく流れ、ときどき対象の前を横切る
    for (const x of [-6.0, -3.6, -1.2, 1.2, 3.6, 6.0]) {
      const c = S.props.column(2.6, 0.14);
      c.position.set(x, 0, 3);
      S.scene.add(c);
    }

    applyTrackingFollow(S.camera, S.target, 0, true);

    return {
      update(t, on) {
        const subjectX = applyTrackingFollow(S.camera, S.target, t, on);
        fig.position.x = subjectX;
        mark.position.x = subjectX;
      },
      hud(t, on) {
        const subjectX = subjectXAt(t);
        const cameraX = cameraXAt(t, on);
        return {
          tag: on ? "並走(対象とカメラが一緒に動く)" : "固定(カメラは止まったまま)",
          lines: [
            `対象x ${fmt.num(subjectX)} · カメラx ${fmt.num(cameraX)}`,
            `相対x ${fmt.num(subjectX - cameraX)}${on ? "(一定)" : ""}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(-9.5, 6.5, 9.5),
        target: new THREE.Vector3(0, 1, 0),
      },
    };
  },
};
export default demo;
