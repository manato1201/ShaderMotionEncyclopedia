/* 硬い影。格子フェンス越しの光が地面と人形に格子影を落とすかどうかを見る。
   比較の off は「遮蔽を調べず影が消える」、on は「細い格子でも硬い影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createShadowRays } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ray-traced-shadow-rays",
  still: 1.5,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: 152,
      keyElevation: 42,
      keyIntensity: 3.1,
      shadowExtent: 6,
      focus: new THREE.Vector3(0, 0.8, 0),
    });
    const subject = createShadowRays();
    S.scene.add(subject.group);

    S.camera.fov = 37;
    S.camera.position.set(2.35, 3.0, 5.9);
    S.target.set(-0.25, 0.8, -0.25);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "細い格子でも硬い影" : "遮蔽を調べず影が消える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 格子の向き ${fmt.deg(subject.state.fenceDeg)}`,
            on ? "格子 9×5 本の影が地面と人形に落ちる" : "光が格子を素通りする",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
