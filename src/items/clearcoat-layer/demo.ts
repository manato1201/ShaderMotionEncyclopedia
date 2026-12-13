/* クリアコート層(下地の上に薄い艶)。比較の off は「一層だけ(粗さ0.35)」、on は「下地0.55+クリアコート」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createClearcoatLayerMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "clearcoat-layer",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createClearcoatLayerMaterial({ base: "#7a2226", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ped = S.props.pedestal(1.05, 0.45, "amber");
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
          tag: on ? "下地0.55+クリアコート" : "一層だけ(粗さ0.35)",
          lines: [
            `coat ${fmt.num(u.uCoat!.value, 2)} · coat roughness ${fmt.num(u.uCoatRough!.value, 2)}`,
            `下地 roughness ${on ? "0.55" : "0.35"} · F0 0.04`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uCoat", label: "クリアコートの量", min: 0, max: 1.5, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uCoat!.value = v) },
        { key: "uCoatRough", label: "coatの粗さ", min: 0.02, max: 0.5, step: 0.01, value: 0.08, digits: 2, apply: (v) => (u.uCoatRough!.value = v) },
      ],
    };
  },
};
export default demo;
