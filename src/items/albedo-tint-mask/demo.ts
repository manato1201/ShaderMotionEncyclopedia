/* アルベドの色替えマスク(塗り分け)。比較の off は「全体を差し色で染める」、on は「マスクの所だけ染める」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createAlbedoTintMaskMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "albedo-tint-mask",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createAlbedoTintMaskMaterial({ base: "#e4dfd6", accent: "#ff6f61" })));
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
    S.scene.add(group, S.props.mark(1.55, "coral"));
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
          tag: on ? "マスクの所だけ染める" : "全体を差し色で染める",
          lines: [
            `tint strength ${fmt.num(u.uTintStrength!.value, 2)} · edge soft ${fmt.num(u.uEdgeSoft!.value, 3)}`,
            `マスク = 円 + 斜め帯`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uTintStrength", label: "色替えの強さ", min: 0, max: 1, step: 0.01, value: 0.85, digits: 2, apply: (v) => (u.uTintStrength!.value = v) },
        { key: "uEdgeSoft", label: "縁のぼかし", min: 0.005, max: 0.12, step: 0.005, value: 0.03, digits: 3, apply: (v) => (u.uEdgeSoft!.value = v) },
      ],
    };
  },
};
export default demo;
