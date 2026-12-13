/* 粗さのムラ(指紋と汚れのつや消し)。比較の off は「粗さ0.35で一様」、on は「ノイズで粗さにムラを入れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createRoughnessVariationMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "roughness-variation",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createRoughnessVariationMaterial({ base: "#2e343b", accent: "#9a8cff" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ped = S.props.pedestal(1.05, 0.45, "violet");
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
          tag: on ? "ノイズで粗さにムラを入れる" : "粗さ0.35で一様",
          lines: [
            `roughness 0.35 + variation ${fmt.num(u.uVariation!.value, 2)}`,
            `smudge scale ${fmt.num(u.uSmudgeScale!.value, 1)} · 色は一定`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uVariation", label: "ムラの強さ", min: 0, max: 0.8, step: 0.01, value: 0.5, digits: 2, apply: (v) => (u.uVariation!.value = v) },
        { key: "uSmudgeScale", label: "ムラの細かさ", min: 1, max: 8, step: 0.1, value: 3.0, digits: 1, apply: (v) => (u.uSmudgeScale!.value = v) },
      ],
    };
  },
};
export default demo;
