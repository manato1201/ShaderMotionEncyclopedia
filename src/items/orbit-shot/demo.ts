/* 周回ショット。台座の上のマネキンを中心に、カメラが半径6・高さ2.2で6秒に1周する。
   比較の off は「正面のまま」。still=1.5 は真横(90°)からの絵。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  applyFrontFixed,
  applyOrbitShot,
  orbitAngleDeg,
  type OrbitShot,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "orbit-shot",
  still: 1.5,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 14,
      fogFar: 40,
      shadowExtent: 9,
      focus: new THREE.Vector3(0, 1, 0),
    });

    // 主役: 台座とマネキン
    const pedestal = S.props.pedestal(0.9, 0.55, "teal");
    const fig = S.props.figure("bone");
    fig.position.y = pedestal.userData.top as number;
    // 床の輪はカメラの通り道(半径6)
    S.scene.add(pedestal, fig, S.props.mark(6, "teal"));

    // 周囲の柱: 半径3.8に8本。軸上を避けて置くので正面・真横では対象を隠さない
    for (let k = 0; k < 8; k++) {
      const a = THREE.MathUtils.degToRad(22.5 + k * 45);
      const c = S.props.column(3.2);
      c.position.set(3.8 * Math.sin(a), 0, 3.8 * Math.cos(a));
      S.scene.add(c);
    }

    const shot: OrbitShot = {
      target: new THREE.Vector3(0, 1.35, 0),
      radius: 6,
      height: 2.2,
      fov: 40,
      loopSeconds: 6,
    };
    S.target.copy(shot.target);
    applyOrbitShot(S.camera, shot, 0);

    return {
      update(t, on) {
        if (on) applyOrbitShot(S.camera, shot, t);
        else applyFrontFixed(S.camera, shot);
        S.target.copy(shot.target);
      },
      hud(t, on) {
        const angle = on ? orbitAngleDeg(t, shot.loopSeconds) : 0;
        return {
          tag: on ? "対象のまわりを回る" : "正面のまま",
          lines: [
            `ANGLE ${fmt.deg(angle, 0)} · RADIUS ${fmt.num(shot.radius)}`,
            `HEIGHT ${fmt.num(shot.height)} · 1周 ${fmt.sec(shot.loopSeconds)}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(10, 7, 10),
        target: new THREE.Vector3(0, 1, 0),
      },
    };
  },
};
export default demo;
