/* 集中線。夕景の絵に、中心へ集まるマンガの集中線を重ねる。
   比較の off は「夕景の絵のまま」、on は「中心へ集まる集中線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture } from "../../kit/scenery";
import { paintDusk } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "concentration-lines",
  still: 1.2,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, focus: new THREE.Vector3(0, 1.6, 0) });
    const picture = S.track(pictureTexture(paintDusk(), false));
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
    fig.scale.setScalar(0.62);
    fig.position.set(-1.85, 0, 0.85);
    fig.rotation.y = 0.5;
    S.scene.add(fig, S.props.mark(0.55, "amber").translateX(-1.85).translateZ(0.85));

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
          tag: on ? "中心へ集まる集中線" : "夕景の絵のまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 流れ 3 周`,
            on ? `区画 180 · 太さ amount ${fmt.num(u.uAmount!.value)}` : "効果なし",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uAmount", label: "線の太さ", min: 0.2, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uDensity", label: "角度の区画数", min: 60, max: 360, step: 10, value: 180, digits: 0, apply: (v) => (u.uDensity!.value = v) },
      ],
    };
  },
};
export default demo;
