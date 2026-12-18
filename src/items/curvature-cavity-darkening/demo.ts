/* 窪みに汚れが溜まる質感。溝の石柱と岩の塊で、窪みと稜線の色を切り替える。
   比較の off は「一様な石色」、on は「溝は暗く汚れ、稜線は擦れて明るい」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createCurvatureCavity } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "curvature-cavity-darkening",
  still: 1.6,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.15, 0), shadowExtent: 5 });
    const subject = createCurvatureCavity();
    S.scene.add(subject.group);

    S.camera.fov = 36;
    S.camera.position.set(0.4, 2.0, 5.4);
    S.target.set(0, 1.15, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "溝は暗く汚れ、稜線は明るい" : "一様な石色",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 溝 14 本`,
            on ? "窪みほど茶色く、山ほど白っぽい" : "曲率マスクなし",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
