/* 膨らみの変形。比較の off は「変形なし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createVertexBulgeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "vertex-bulge",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createVertexBulgeMaterial());
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.62, 160, 120), mat);
    hero.position.y = top + 0.78;
    S.scene.add(hero);

    const shadow = studio.contactShadow(0.8, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU;
        hero.rotation.y = 0; // 膨らみの中心が回るので球は回さない

        const sway = Math.sin(a) * 0.1;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        return {
          tag: on ? "中心から外へ膨らむ" : "変形なし",
          lines: [`amount ${fmt.num(u.uAmount!.value)} · t ${fmt.sec(t)}`],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uAmount", label: "押し出し", min: 0, max: 0.8, step: 0.05, value: 0.35, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
