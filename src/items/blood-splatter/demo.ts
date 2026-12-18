/* 血しぶき。壁の板に飛沫と染みを描く。比較の off は「きれいな壁」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BLOOD_LOOP, createBloodSplatterMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "blood-splatter",
  still: 0.6,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -28, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, -0.8) });
    const mat = studio.bind(createBloodSplatterMaterial());
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.9), mat);
    wall.position.set(0, 1.25, -1.1);
    wall.receiveShadow = true;
    S.scene.add(wall);
    // 壁の枠と手前の木箱・樽(場面の手がかり)
    const frame = S.props.block(3.16, 2.06, 0.08, S.mat.matte("graphite"));
    frame.position.set(0, 0.22, -1.16);
    S.scene.add(frame);
    const crate = S.props.block(0.62, 0.62, 0.62, S.mat.matte("#7a5c3d"));
    crate.position.set(-1.25, 0, 0.15);
    crate.rotation.y = 0.4;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.78, 24), S.mat.metal("#5a4632"));
    barrel.position.set(1.3, 0.39, 0.1);
    barrel.castShadow = true;
    S.scene.add(crate, barrel);
    S.camera.fov = 34;
    S.camera.position.set(0.35, 1.55, 3.4);
    S.target.set(0, 1.15, -0.9);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const ph = (((t / BLOOD_LOOP + 0.18) % 1) + 1) % 1;
        return {
          tag: on ? "飛沫が飛び、染みが残る" : "きれいな壁",
          lines: [
            `phase ${fmt.num(ph)} · loop ${BLOOD_LOOP}s`,
            on ? `droplets 42 · amount ${fmt.num(u.uAmount!.value)}` : "amount 0",
          ],
        };
      },
      select: [wall],
      uniforms: [
        { key: "uAmount", label: "量と濃さ", min: 0, max: 1.5, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
