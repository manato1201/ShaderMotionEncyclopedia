/* 環境遮蔽(AO)。部屋の隅に積んだ箱と樽の、隅や接地部の暗さを見る。
   比較の off は「隅まで一様に明るい」、on は「窪みや接地部が暗く締まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createSdfAo } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "sdf-ambient-occlusion",
  still: 1.5,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: 28,
      keyElevation: 52,
      keyIntensity: 2.2,
      fogNear: 10,
      fogFar: 28,
      focus: new THREE.Vector3(-0.2, 1.0, -0.4),
      shadowExtent: 6,
    });
    const subject = createSdfAo();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(2.7, 2.6, 5.6);
    S.target.set(-0.25, 1.0, -0.5);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "窪みや接地部が暗く締まる" : "隅まで一様に明るい",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 遮蔽物 8 個`,
            on ? `最も暗い隅の明るさ ${fmt.pct(subject.state.darkest)}` : "環境遮蔽なし",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
