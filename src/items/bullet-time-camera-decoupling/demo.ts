/* バレットタイム。跳躍の頂点で人形と玉が止まり、カメラだけが周りを巡る。
   比較の off は「被写体も通常時間・カメラ固定」、on は「被写体は止まり視点だけ巡る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createBulletTime } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "bullet-time-camera-decoupling",
  still: 1.4,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.25, 0), shadowExtent: 5 });
    const subject = createBulletTime();
    S.scene.add(subject.group);
    const mark = S.props.mark(1.25, "amber");
    S.scene.add(mark);

    S.camera.fov = 36;
    S.camera.position.set(0.4, 1.85, 5.2);
    S.target.set(0, 1.3, 0);
    const base = S.camera.position.clone();

    return {
      update(t, on) {
        subject.update(t, on);
        if (on) {
          // カメラだけが 1 ループで 1 周する(頭と尻で同じ位置)
          const a = (((t / LOOP) % 1) + 1) % 1 * Math.PI * 2;
          const r = Math.hypot(base.x, base.z);
          const a0 = Math.atan2(base.x, base.z);
          S.camera.position.set(
            Math.sin(a0 + a) * r,
            base.y + Math.sin(a * 2) * 0.22,
            Math.cos(a0 + a) * r,
          );
        } else {
          S.camera.position.copy(base);
        }
      },
      hud(t, on) {
        const ph = (((t / LOOP) % 1) + 1) % 1;
        return {
          tag: on ? "被写体は止まり視点だけ巡る" : "被写体も通常時間で動く",
          lines: [
            `被写体の時間倍率 ${fmt.num(subject.state.subjectRate, 1)}x · 腰の高さ ${fmt.num(subject.state.hipY)}m`,
            on ? `カメラ周回 ${fmt.deg(ph * 360)} / 360°` : "カメラ固定",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
