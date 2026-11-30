/* ドメインワープ。台座の上の球と、後ろに立てた板に、同じ大理石の素材を当てる。模様は時間で漂い、8 秒で元に戻る。
   比較の off は「fBm だけ」、on は「fBm で座標を 2 段ずらした fBm」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createDomainWarpMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "domain-warp",
  still: 2.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 42, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.5, "violet");
    S.scene.add(ped, S.props.mark(1.3, "violet"));
    const top = ped.userData.top as number;

    const mat = studio.bind(S.track(createDomainWarpMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 128, 96), mat);
    ball.position.y = top + 0.5;
    ball.castShadow = true;
    const slab = S.props.block(1.5, 1.9, 0.1, mat);
    slab.position.set(0.15, 0, -1.25);
    slab.rotation.y = -0.18;
    S.scene.add(ball, slab);

    S.camera.fov = 32;
    S.camera.position.set(1.3, 2.05, 4.9);
    S.target.set(0, top + 0.6, -0.4);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uWarpOn!.value = on ? 1 : 0;
        ball.rotation.y = a * 0.25;
      },
      hud(t, on) {
        return {
          tag: on ? "fBm で座標を 2 段ずらす" : "fBm だけ",
          lines: [
            on ? `f = fbm(p + ${fmt.num(u.uWarp!.value, 1)}·r) · r = fbm3(p + ${fmt.num(u.uWarp!.value, 1)}·q)` : "f = fbm(p)",
            `scale ${fmt.num(u.uScale!.value, 1)} · drift ${fmt.deg(((t / LOOP) * 360) % 360)}`,
          ],
        };
      },
      select: [ball],
      uniforms: [
        { key: "uWarp", label: "ずらす強さ k", min: 0, max: 5, step: 0.05, value: 2.0, digits: 2, apply: (v) => (u.uWarp!.value = v) },
        { key: "uScale", label: "模様の細かさ", min: 0.4, max: 5, step: 0.05, value: 1.3, digits: 2, apply: (v) => (u.uScale!.value = v) },
        { key: "uDrift", label: "漂いの半径", min: 0, max: 2, step: 0.05, value: 0.6, digits: 2, apply: (v) => (u.uDrift!.value = v) },
      ],
    };
  },
};
export default demo;
