
/* ワープ歪曲。リングの向こうの星空が渦を巻く。off は歪んでいない星空。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { WARP_LOOP, createWarpMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "warp-distortion",
  still: 1.25,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, env: 0.25, fogNear: 8, fogFar: 24, focus: new THREE.Vector3(0, 1.6, -1) });
    const skyMat = studio.bind(createWarpMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), skyMat);
    plate.position.set(0, 2.2, -3.0);
    S.scene.add(plate);
    // ワープリング: 金属の輪と光る内縁、支柱
    const ring = new THREE.Group();
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 24, 96), S.mat.metal("stone"));
    torus.castShadow = true;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.035, 12, 96), S.mat.glow("#3fd8ff", 3));
    ring.add(torus, inner);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), S.mat.glow("#9a8cff", 2.2));
      stud.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.13);
      ring.add(stud);
    }
    ring.position.set(0, 1.85, -1.2);
    S.scene.add(ring);
    for (const x of [-1.15, 1.15]) {
      const post = S.props.block(0.18, 0.85, 0.3, S.mat.metal("graphite"));
      post.position.set(x, 0, -1.2);
      S.scene.add(post);
    }
    const figure = S.props.figure("bone");
    figure.position.set(1.55, 0, 0.35);
    figure.rotation.y = -0.5;
    S.scene.add(figure);
    const shadow = studio.contactShadow(0.5, 0.5);
    shadow.position.set(1.55, 0.004, 0.35);
    S.camera.fov = 38;
    S.camera.position.set(0.5, 2.0, 5.4);
    S.target.set(0, 1.8, -1);
    const u = skyMat.uniforms as Record<string, THREE.IUniform<number>>;
    let swirl = 0;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / WARP_LOOP) * TAU;
        swirl = on ? 2.6 * (0.65 + 0.35 * Math.sin(phase)) : 0;
        ring.rotation.z = on ? Math.sin(phase) * 0.12 : 0;
        inner.scale.setScalar(on ? 1 + Math.sin(phase * 2) * 0.015 : 1);
      },
      hud(t, on) {
        const tt = ((t % WARP_LOOP) + WARP_LOOP) % WARP_LOOP;
        return {
          tag: on ? "渦を巻くワープ空間" : "歪んでいない星空",
          lines: [`t ${fmt.sec(tt)} / ${WARP_LOOP}s`, `中心の回転 ${fmt.num(swirl)} rad`],
        };
      },
      select: [ring],
      uniforms: [
        { key: "uIntensity", label: "歪みの強さ", min: 0.3, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
