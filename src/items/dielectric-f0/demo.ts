/* 誘電体のF0(正面の反射率)。比較の off は「反射率を0.04で一定にする」、on は「Schlick近似で斜めほど強く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createDielectricF0Material } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "dielectric-f0",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createDielectricF0Material({ base: "#2e4a52", accent: "#3fd8c7" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ped = S.props.pedestal(1.05, 0.45, "teal");
    const top = ped.userData.top as number;
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.62, 96, 64), mat);
    sphere.position.set(-0.28, top + 0.78, 0);
    sphere.castShadow = true;
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.27, 0.085, 220, 32, 2, 3), mat);
    knot.position.set(0.82, top + 0.52, -0.18);
    knot.castShadow = true;
    const shadow = studio.contactShadow(0.72, 0.5);
    shadow.position.set(-0.28, top + 0.004, 0);
    S.scene.add(ped, sphere, knot);
    S.camera.fov = 32;
    S.camera.position.set(0.35, 1.55, 4.7);
    S.target.set(0, 0.98, 0);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      sphere.rotation.y = a;
      knot.rotation.set(0.35, a, 0);
    };
    const select = [sphere];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "Schlick近似で斜めほど強く" : `反射率をF0 ${fmt.num(Math.pow((u.uIor!.value - 1) / (u.uIor!.value + 1), 2), 3)}で一定にする`,
          lines: [
            `IOR ${fmt.num(u.uIor!.value, 2)} · F0 ${fmt.num(Math.pow((u.uIor!.value - 1) / (u.uIor!.value + 1), 2), 3)}`,
            `roughness ${fmt.num(u.uRoughness!.value, 2)} · 斜めで反射率→1`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uIor", label: "屈折率 IOR", min: 1.0, max: 2.4, step: 0.01, value: 1.5, digits: 2, apply: (v) => (u.uIor!.value = v) },
        { key: "uRoughness", label: "粗さ", min: 0.03, max: 0.8, step: 0.01, value: 0.18, digits: 2, apply: (v) => (u.uRoughness!.value = v) },
      ],
    };
  },
};
export default demo;
