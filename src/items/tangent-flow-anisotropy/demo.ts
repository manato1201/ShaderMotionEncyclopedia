/* 接線方向の異方性(円盤の筋に沿う光)。比較の off は「等方性の丸いハイライト」、on は「接線に沿って伸ばす」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createTangentFlowAnisotropyMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "tangent-flow-anisotropy",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createTangentFlowAnisotropyMaterial({ base: "#b9bec6", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const tilt = new THREE.Group();
    tilt.position.set(0, 1.14, 0);
    tilt.rotation.x = 1.12;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 128), mat);
    disc.castShadow = true;
    tilt.add(disc);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 48), S.mat.metal("graphite"));
    hub.position.y = 0.02;
    tilt.add(hub);
    const stem = S.props.block(0.07, 0.72, 0.07, S.mat.metal("graphite"));
    stem.position.set(0, 0, -0.28);
    const base = S.props.block(1.15, 0.08, 0.6, S.mat.matte("graphite"));
    base.position.set(0, 0, -0.18);
    const shadow = studio.contactShadow(0.8, 0.45);
    shadow.position.y = 0.004;
    S.scene.add(tilt, stem, base, S.props.mark(1.25, "amber"));
    S.camera.fov = 32;
    S.camera.position.set(0.35, 1.65, 4.6);
    S.target.set(0, 0.98, 0);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      disc.rotation.y = a;
      tilt.rotation.y = Math.sin(a) * 0.3;
    };
    const select = [disc];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "接線に沿って伸ばす" : "等方性の丸いハイライト",
          lines: [
            `anisotropy ${fmt.num(u.uAnisotropy!.value, 2)} · shininess ${fmt.num(u.uShininess!.value, 0)}`,
            `接線 = 同心円の向き`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uAnisotropy", label: "異方性の強さ", min: 0, max: 1, step: 0.01, value: 0.85, digits: 2, apply: (v) => (u.uAnisotropy!.value = v) },
        { key: "uShininess", label: "ハイライトの鋭さ", min: 20, max: 200, step: 5, value: 90, digits: 0, apply: (v) => (u.uShininess!.value = v) },
      ],
    };
  },
};
export default demo;
