/* 半球の環境光。回るマネキンの上側に空の色、下側に地面の色が乗る。比較の off は「一様な環境光」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createHemisphereAmbientMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "hemisphere-ambient",
  still: 0.8,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "violet");
    S.scene.add(ped, S.props.mark(1.25, "violet"));
    const top = ped.userData.top as number;

    const mat = studio.bind(createHemisphereAmbientMaterial({ base: "#e4dfd6" }));
    const figure = S.props.figure("bone");
    figure.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = mat;
    });
    figure.position.y = top;
    S.scene.add(figure);

    const shadow = studio.contactShadow(0.7, 0.55);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(2.4, 2.1, 4.2);
    S.target.set(0, top + 0.85, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uOn!.value = on ? 1 : 0;
        figure.rotation.y = (t / 6) * TAU; // 6 秒で 1 周(ループの頭と尻で一致)
      },
      hud(_t, on) {
        return {
          tag: on ? "空と地面の色を法線の上下で混ぜる" : "一様な環境光",
          lines: [`環境光 ${fmt.num(u.uAmbientStrength!.value, 1)} · 空 #5ea9ff · 地面 #b06a35`],
        };
      },
      select: [figure],
      uniforms: [
        { key: "uAmbientStrength", label: "環境光の強さ", min: 0, max: 3, step: 0.1, value: 2.6, digits: 1, apply: (v) => (u.uAmbientStrength!.value = v) },
      ],
    };
  },
};
export default demo;
