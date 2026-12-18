/* 暗視(ナイトビジョン)。夜の街の絵を、緑の増幅管で覗いた暗視に変える。
   比較の off は「暗い夜の街のまま」、on は「緑に増幅した暗視」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture } from "../../kit/scenery";
import { paintNightCity } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "night-vision",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, focus: new THREE.Vector3(0, 1.6, 0) });
    const picture = S.track(pictureTexture(paintNightCity(1600, 1000), false));
    const mat = S.track(createMaterial(picture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.25), mat);
    plate.position.y = 1.68;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(5.2 + 0.14, 3.25 + 0.14, 0.07),
      S.mat.matte("graphite"),
    );
    frame.position.set(0, 1.68, -0.055);
    frame.castShadow = true;
    frame.receiveShadow = true;
    S.scene.add(plate, frame);
    const fig = S.props.figure();
    fig.scale.setScalar(0.66);
    fig.position.set(1.95, 0, 0.8);
    fig.rotation.y = -0.6;
    S.scene.add(fig, S.props.mark(0.55, "teal").translateX(1.95).translateZ(0.8));

    S.camera.fov = 36;
    S.camera.position.set(0, 1.8, 5.6);
    S.target.set(0, 1.62, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "緑に増幅した暗視" : "暗い夜の街のまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 粒は 24 コマ/秒`,
            on ? `増幅 gain ${fmt.num(u.uGain!.value, 1)} · 円形視野` : "増幅なし",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uAmount", label: "暗視の強さ", min: 0.2, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uGain", label: "増幅 gain", min: 0.8, max: 6, step: 0.1, value: 2.6, digits: 1, apply: (v) => (u.uGain!.value = v) },
      ],
    };
  },
};
export default demo;
