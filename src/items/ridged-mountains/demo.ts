/* 稜線の山脈(リジッドノイズ)。板を押し上げた地形で、比較の off は「fBm のなめらかな丘」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createRidgedMountainsMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ridged-mountains",
  still: 2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.4, 0) });
    S.scene.add(S.props.mark(1.9, "teal"));
    const mat = studio.bind(createRidgedMountainsMaterial());
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.5, 220, 160), mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.02;
    S.scene.add(ground);
    S.camera.fov = 32;
    S.camera.position.set(2.4, 2.5, 3.8);
    S.target.set(0, 0.35, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 8) * TAU;
        const sway = Math.sin(a) * 0.1;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(_t, on) {
        return {
          tag: on ? "絶対値で折り返した稜線" : "fBm のなめらかな丘",
          lines: [
            on ? `height ${fmt.num(u.uHeight!.value, 2)} · scale ${fmt.num(u.uScale!.value, 1)}` : "ridge を使わない",
          ],
        };
      },
      select: [ground],
      uniforms: [
        { key: "uHeight", label: "山の高さ", min: 0.1, max: 1.6, step: 0.01, value: 0.85, digits: 2, apply: (v) => (u.uHeight!.value = v) },
        { key: "uScale", label: "ノイズの細かさ", min: 0.5, max: 4, step: 0.1, value: 1.6, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;
