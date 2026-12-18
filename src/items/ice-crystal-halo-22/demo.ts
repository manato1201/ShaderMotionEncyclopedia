/* 太陽の周りの氷晶ハロ。冬の空に、内側が赤い環が現れるかどうかを見る。
   比較の off は「環のない空」、on は「太陽を囲む 22 度の環」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createIceHalo } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ice-crystal-halo-22",
  still: 1.5,
  setup(S) {
    const studio = S.studio({
      floor: "plain",
      keyIntensity: 1.5,
      rim: 0.5,
      env: 0.2,
      fogNear: 8,
      fogFar: 24,
      focus: new THREE.Vector3(0, 1.6, -1),
    });
    const subject = createIceHalo();
    S.scene.add(subject.group);
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.88);
    figure.position.set(0.95, 0, -0.35);
    figure.rotation.y = Math.PI;
    S.scene.add(figure);
    const shadow = studio.contactShadow(0.5, 0.45);
    shadow.position.set(0.95, 0.004, -0.35);

    S.camera.fov = 36;
    S.camera.position.set(0.15, 1.8, 4.9);
    S.target.set(0, 1.95, -1.2);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "太陽を囲む 22 度の環" : "環のない空",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 環の半径 22°`,
            on ? "内側が赤く、外側が青い" : "薄雲と太陽だけ",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
