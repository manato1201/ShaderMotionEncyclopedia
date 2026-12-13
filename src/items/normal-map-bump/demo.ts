/* 法線マップ(凹凸の見せかけ)。平らな板の法線だけを揺らし、陰影で凹凸に見せる。比較の off は「平らな面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createNormalMapBumpMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "normal-map-bump",
  still: 0.75,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -20, keyElevation: 38, focus: new THREE.Vector3(0, 1.3, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.25, "teal"));
    const top = ped.userData.top as number;

    const group = new THREE.Group();
    const frame = S.props.block(1.66, 1.66, 0.08, S.mat.matte("graphite"));
    frame.position.set(0, -0.83, -0.05);
    group.add(frame);
    const mat = studio.bind(createNormalMapBumpMaterial({ base: "#cfd8de" }));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mat);
    group.add(plate);
    group.position.y = top + 0.95;
    S.scene.add(group);

    const shadow = studio.contactShadow(0.75, 0.55);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(1.8, 2.1, 4.4);
    S.target.set(0, top + 0.9, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU; // 6 秒で 1 周(ループの頭と尻で一致)
        group.rotation.y = Math.sin(a) * 0.45;
        group.rotation.x = Math.sin(a * 2) * 0.06;
      },
      hud(_t, on) {
        return {
          tag: on ? "法線を揺らして凹凸に見せる" : "平らな面",
          lines: [`模様 6周期×6周期 · 強さ ${fmt.num(u.uBumpStrength!.value, 1)}`],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uBumpStrength", label: "凹凸の強さ", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uBumpStrength!.value = v) },
        { key: "uBumpScale", label: "模様の細かさ", min: 2, max: 12, step: 1, value: 6, digits: 0, apply: (v) => (u.uBumpScale!.value = v) },
      ],
    };
  },
};
export default demo;
