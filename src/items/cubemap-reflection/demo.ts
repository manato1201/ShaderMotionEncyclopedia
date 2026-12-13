/* キューブマップ反射(環境を映す金属)。比較の off は「キューブマップなし(式の環境反射+鏡面)」、on は「キューブマップを映す」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createCubemapReflectionMaterial, makeEnvCubeTexture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cubemap-reflection",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const tex = S.track(makeEnvCubeTexture("#3fd8c7"));
    const mat = studio.bind(S.track(createCubemapReflectionMaterial({ base: "#c8ccd2", accent: "#3fd8c7", texture: tex })));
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
          tag: on ? "キューブマップを映す" : "キューブマップなし(式の環境反射+鏡面)",
          lines: [
            `roughness ${fmt.num(u.uRoughness!.value, 2)} · mip bias ${fmt.num(u.uRoughness!.value * 4, 2)}`,
            `reflection ${fmt.num(u.uReflection!.value, 2)} · 128px×6面`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uRoughness", label: "粗さ(ぼかし)", min: 0, max: 1, step: 0.01, value: 0.12, digits: 2, apply: (v) => (u.uRoughness!.value = v) },
        { key: "uReflection", label: "反射の強さ", min: 0, max: 1.5, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uReflection!.value = v) },
      ],
    };
  },
};
export default demo;
