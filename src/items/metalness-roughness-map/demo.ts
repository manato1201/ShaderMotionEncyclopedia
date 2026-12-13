/* 金属度・粗さマップ(質感の分布図)。比較の off は「全体が金属度0.5・粗さ0.45」、on は「分布図で区画ごとに変える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createMetalnessRoughnessMapMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "metalness-roughness-map",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createMetalnessRoughnessMapMaterial({ base: "#8d939b", accent: "#ffb056" })));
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
    S.scene.add(group, S.props.mark(1.55, "amber"));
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
          tag: on ? "分布図で区画ごとに変える" : "全体が金属度0.5・粗さ0.45",
          lines: on
            ? [
                `cells ${fmt.num(u.uCells!.value, 0)}×${fmt.num(u.uCells!.value, 0)} · roughness 0.10→${fmt.num(u.uRoughMax!.value, 2)}`,
                `metalness 0→1(横方向)`,
              ]
            : [`metalness 0.50 · roughness 0.45`, `区画なし(全体一様)`],
        };
      },
      select,
      uniforms: [
        { key: "uCells", label: "区画の数", min: 2, max: 6, step: 1, value: 4, digits: 0, apply: (v) => (u.uCells!.value = v) },
        { key: "uRoughMax", label: "粗さの上限", min: 0.4, max: 1, step: 0.01, value: 0.85, digits: 2, apply: (v) => (u.uRoughMax!.value = v) },
      ],
    };
  },
};
export default demo;
