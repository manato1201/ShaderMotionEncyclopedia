/* 摩擦で止まる: レールの上で箱を滑らせ、止まる位置の旗と速度の矢印を見せる。
   比較の off は摩擦係数を 0.09 に落とす。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { slideLoop, stopInfo, type FrictionSlide } from "./three";
import type { Demo } from "../../demos/types";

const ON: FrictionSlide = { speed: 1.8, mu: 0.36, gravity: 5 };
const OFF: FrictionSlide = { ...ON, mu: 0.09 };
const X0 = -1.55;

const demo: Demo = {
  id: "friction-slide",
  still: 1.3,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 54, focus: new THREE.Vector3(0, 0.4, 0) });
    const rail = S.props.block(4.3, 0.16, 0.8, S.mat.matte("graphite"));
    S.scene.add(rail);
    // 距離の目盛り
    for (let k = 0; k <= 8; k++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.8), S.mat.matte("stone"));
      tick.position.set(X0 + k * 0.45, 0.17, 0);
      S.scene.add(tick);
    }
    const box = S.props.block(0.46, 0.4, 0.46, S.mat.ceramic("bone"));
    S.scene.add(box);
    // 止まる位置の旗
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.85, 8), S.mat.metal("stone"));
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.02), S.mat.glow("amber", 1.6));
    S.scene.add(pole, flag);
    const arrowGeo = new THREE.ConeGeometry(0.06, 0.18, 20);
    arrowGeo.rotateZ(-Math.PI / 2);
    const arrow = new THREE.Mesh(arrowGeo, S.mat.glow("amber", 1.8));
    S.scene.add(arrow);

    S.camera.fov = 34;
    S.camera.position.set(0.5, 2.0, 5.4);
    S.target.set(0, 0.5, 0);
    return {
      update(t, on) {
        const f = on ? ON : OFF;
        const s = slideLoop(t, f);
        box.position.set(X0 + s.x, 0.16, 0);
        const stopX = X0 + stopInfo(f).distance;
        const flagX = Math.min(stopX, 2.0);
        pole.position.set(flagX, 0.16 + 0.425, -0.3);
        flag.position.set(flagX + 0.16, 0.16 + 0.76, -0.3);
        const len = Math.abs(s.v) * 0.5;
        arrow.visible = len > 0.03;
        arrow.scale.set(Math.max(len, 0.001) / 0.18, 1, 1);
        arrow.rotation.y = s.v < 0 ? Math.PI : 0;
        arrow.position.set(X0 + s.x + Math.sign(s.v) * (0.28 + len / 2), 0.85, 0);
      },
      hud(t, on) {
        const f = on ? ON : OFF;
        const s = slideLoop(t, f);
        const info = stopInfo(f);
        return {
          tag: on ? "摩擦が大きい(μ 0.36)" : "摩擦が小さい(μ 0.09)",
          lines: [
            `進んだ距離 ${fmt.num(s.x)} · 速さ ${fmt.num(s.v)}`,
            `止まるまで ${fmt.num(info.distance)} · ${fmt.sec(info.time)}`,
          ],
        };
      },
      select: [box],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 0.4, 0) },
    };
  },
};
export default demo;
