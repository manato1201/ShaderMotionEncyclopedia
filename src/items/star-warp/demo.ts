/* 星のワープ。門形の枠に掛けた板の上で、72 個の星が中心から放射状に流れる。
   比較の off は「止まった星」(位相が進まず、筋の長さも 0)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createStarWarpMaterial, STAR_COUNT, STAR_WARP_LOOP } from "./three";
import type { Demo } from "../../demos/types";

const BOARD_W = 3.4;
const BOARD_H = 2.1;

const demo: Demo = {
  id: "star-warp",
  still: 1.7,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 1.3, 0) });
    S.scene.add(S.props.gantry(3.9, 2.55, "violet"), S.props.mark(1.5, "violet"));

    // 板(星のワープ)と、その後ろの枠
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_W + 0.16, BOARD_H + 0.16, 0.08),
      S.mat.metal("graphite"),
    );
    frame.position.set(0, 1.32, -0.1);
    frame.castShadow = true;
    const boardMat = studio.bind(createStarWarpMaterial({ aspect: BOARD_W / BOARD_H }));
    const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD_W, BOARD_H), boardMat);
    board.position.set(0, 1.32, -0.05);
    S.scene.add(frame, board);

    S.camera.fov = 32;
    S.camera.position.set(0.55, 1.65, 4.7);
    S.target.set(0, 1.28, 0);
    const basePos = S.camera.position.clone();

    const u = boardMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = ((t % STAR_WARP_LOOP) + STAR_WARP_LOOP) % STAR_WARP_LOOP;
        u.uWarp!.value = on ? 1 : 0;
        // カメラはごくわずかに左右へ揺れる(6 秒で 1 周し、頭と尻で一致)
        const a = (t / STAR_WARP_LOOP) * TAU;
        S.camera.position.set(basePos.x + Math.sin(a) * 0.18, basePos.y, basePos.z);
      },
      hud(t, on) {
        const tt = ((t % STAR_WARP_LOOP) + STAR_WARP_LOOP) % STAR_WARP_LOOP;
        return {
          tag: on ? "中心から放射状に伸びる" : "止まった星",
          lines: [
            `stars ${STAR_COUNT} · cycles ${fmt.num(u.uCycles!.value, 0)}/${STAR_WARP_LOOP}s`,
            on
              ? `exposure ${fmt.num(u.uExposure!.value)}s · t ${fmt.num(tt)}s`
              : "streak 0 · 静止",
          ],
        };
      },
      select: [board],
      uniforms: [
        { key: "uCycles", label: "周回数(整数で頭尾一致)", min: 0, max: 4, step: 1, value: 2, digits: 0, apply: (v) => (u.uCycles!.value = v) },
        { key: "uExposure", label: "筋の長さ(露出秒)", min: 0, max: 0.4, step: 0.01, value: 0.18, digits: 2, apply: (v) => (u.uExposure!.value = v) },
        { key: "uStarSize", label: "星の太さ", min: 0.004, max: 0.03, step: 0.001, value: 0.011, digits: 3, apply: (v) => (u.uStarSize!.value = v) },
        { key: "uGlow", label: "星の明るさ", min: 0, max: 4, step: 0.1, value: 2.2, digits: 1, apply: (v) => (u.uGlow!.value = v) },
      ],
    };
  },
};
export default demo;
