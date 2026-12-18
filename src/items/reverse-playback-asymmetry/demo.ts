/* 逆再生。滝の水が落ちるか、逆流して登るかを見る。
   比較の off は「通常再生で水が落ちる」、on は「逆再生で水が登る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createReverseWaterfall } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "reverse-playback-asymmetry",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -30,
      keyElevation: 44,
      fogNear: 9,
      fogFar: 26,
      focus: new THREE.Vector3(0, 1.7, -0.5),
      shadowExtent: 6,
    });
    const subject = createReverseWaterfall();
    S.scene.add(subject.group);

    S.camera.fov = 37;
    S.camera.position.set(0.55, 2.15, 5.7);
    S.target.set(0, 1.72, -0.6);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "逆再生で水が岩壁を登る" : "通常再生で水が落ちる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 時間倍率 ${subject.state.rate > 0 ? "+1.0" : "-1.0"}x`,
            on ? "しぶきが集まり、泡が縮む" : "しぶきが散り、泡が広がる",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
