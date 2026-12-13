/* ディテール法線の合成(粗い凹凸+細かい凹凸)。比較の off は「粗い法線だけ」、on は「細かい法線を合成する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createDetailNormalBlendMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "detail-normal-blend",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createDetailNormalBlendMaterial({ base: "#6b6f66", accent: "#3fd8c7" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const group = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 0.08), mat);
    panel.position.set(-0.25, 1.12, 0);
    panel.castShadow = true;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 72, 48), mat);
    orb.position.set(1.32, 0.66, -0.15);
    orb.castShadow = true;
    const stem = S.props.block(0.06, 0.5, 0.06, S.mat.metal("graphite"));
    stem.position.set(-0.25, 0, -0.08);
    const stem2 = S.props.block(0.05, 0.32, 0.05, S.mat.metal("graphite"));
    stem2.position.set(1.32, 0, -0.15);
    const base = S.props.block(2.5, 0.08, 0.55, S.mat.matte("graphite"));
    base.position.set(0.25, 0, -0.05);
    group.add(panel, orb, stem, stem2, base);
    S.scene.add(group, S.props.mark(1.55, "teal"));
    S.camera.fov = 32;
    S.camera.position.set(0.3, 1.4, 4.8);
    S.target.set(0.15, 0.92, 0);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      group.rotation.y = Math.sin(a) * 0.36;
      orb.rotation.y = a;
    };
    const select = [panel];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "細かい法線を合成する" : "粗い法線だけ",
          lines: [
            `detail strength ${fmt.num(u.uDetailStrength!.value, 2)} · scale ${fmt.num(u.uDetailScale!.value, 0)}`,
            `粗い法線 scale 3 · Whiteout合成`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uDetailStrength", label: "細かい法線の強さ", min: 0, max: 1.5, step: 0.01, value: 0.65, digits: 2, apply: (v) => (u.uDetailStrength!.value = v) },
        { key: "uDetailScale", label: "細かい法線の細かさ", min: 6, max: 36, step: 1, value: 18, digits: 0, apply: (v) => (u.uDetailScale!.value = v) },
      ],
    };
  },
};
export default demo;
