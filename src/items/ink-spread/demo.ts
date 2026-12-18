/* インクが広がって現れる。薄い影の球の表面を、種の点からインクがにじんで広がる。比較の off は「円形に出る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createInkSpreadMaterial, inkProgress } from "./three";
import { vaseGeometry } from "../../kit/dressing";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ink-spread",
  still: 1.8,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "violet");
    S.scene.add(ped, S.props.mark(1.25, "violet"));
    const top = ped.userData.top as number;
    const shape = vaseGeometry(1.5);
    // 下地は白磁の花瓶。インクが届いた所だけ色が乗る
    const ghost = new THREE.Mesh(shape, S.mat.ceramic("#e9e4da"));
    ghost.position.y = top + 0.76;
    ghost.scale.setScalar(0.994);
    ghost.castShadow = true;
    S.scene.add(ghost);
    const mat = studio.bind(createInkSpreadMaterial());
    const ball = new THREE.Mesh(shape, mat);
    ball.position.copy(ghost.position);
    S.scene.add(ball);
    const shadow = studio.contactShadow(0.75, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    let amp = 0.35;
    return {
      update(t, on) {
        u.uProgress!.value = inkProgress(t);
        u.uTime!.value = t;
        u.uNoiseAmp!.value = on ? amp : 0;
        const a = (t / 6) * TAU;
        ball.rotation.y = Math.sin(a) * 0.3;
        ghost.rotation.y = ball.rotation.y;
        const sway = Math.sin(a) * 0.08;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        return {
          tag: on ? "ノイズで縁が乱れて広がる" : "円形に出る",
          lines: [
            `progress ${fmt.num(inkProgress(t))}`,
            on ? `amp ${fmt.num(u.uNoiseAmp!.value, 2)} · scale ${fmt.num(u.uNoiseScale!.value, 1)}` : "amp 0(距離だけ)",
          ],
        };
      },
      select: [ghost],
      uniforms: [
        { key: "uNoiseAmp", label: "にじみの乱れ", min: 0, max: 0.8, step: 0.01, value: 0.35, digits: 2, apply: (v) => (amp = v) },
        { key: "uNoiseScale", label: "ノイズの細かさ", min: 0.5, max: 8, step: 0.1, value: 3, digits: 1, apply: (v) => (u.uNoiseScale!.value = v) },
        { key: "uWetWidth", label: "濡れた縁の幅", min: 0.01, max: 0.3, step: 0.005, value: 0.07, digits: 3, apply: (v) => (u.uWetWidth!.value = v) },
      ],
    };
  },
};
export default demo;
