/* ジャンプの放物線。球が真上に跳び、右の点列は滞空を等しい時間間隔で取った高さの見本。
   放物線(on)では点が頂点付近に集まり、等速(off)では等間隔に並ぶ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyJump, jumpSamples, jumpState } from "./three";
import type { Demo } from "../../demos/types";

const BALL_R = 0.42;
const PLATFORM_TOP = 0.12;
const BASE_Y = PLATFORM_TOP + BALL_R; // 球の中心の休止位置

const demo: Demo = {
  id: "jump-arc",
  still: 1.8, // 頂点(滞空 0.8s 開始 + 滞空 2.0s の半分)
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 46, shadowExtent: 5 });

    // 台と立ち位置の印
    const platform = S.props.block(2.8, PLATFORM_TOP, 1.3, S.mat.matte("graphite"));
    S.scene.add(platform);
    const mark = S.props.mark(0.55, "amber");
    mark.position.set(-0.4, PLATFORM_TOP + 0.003, 0);
    S.scene.add(mark);

    // 主役の球
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(BALL_R, 48, 32),
      S.mat.ceramic("amber"),
    );
    ball.castShadow = true;
    ball.receiveShadow = true;
    ball.position.set(-0.4, BASE_Y, 0);
    S.scene.add(ball);

    // 高さの目盛り柱(休止・半分・頂点に横棒)
    const post = S.props.block(0.06, BASE_Y + 1.8, 0.06, S.mat.metal("stone"));
    post.position.set(1.25, 0, -0.35);
    S.scene.add(post);
    for (const h of [0, 0.9, 1.8]) {
      const tick = S.props.block(0.34, 0.035, 0.035, S.mat.glow("amber", 1.6));
      tick.position.set(1.08, BASE_Y + h - 0.0175, -0.35);
      S.scene.add(tick);
    }

    // 等しい時間間隔(滞空の 1/12 刻み)で取った高さの点列
    const dots: THREE.Mesh[] = [];
    for (let i = 0; i < 13; i++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 20, 14),
        S.mat.glow("amber", 2.2),
      );
      dot.position.set(0.72, BASE_Y, 0);
      dots.push(dot);
      S.scene.add(dot);
    }
    const placeDots = (on: boolean) => {
      const heights = jumpSamples(on, dots.length);
      dots.forEach((dot, i) => {
        dot.position.y = BASE_Y + heights[i]!;
      });
    };
    placeDots(true);

    S.camera.position.set(3.2, 2.1, 5.4);
    S.camera.fov = 40;
    S.target.set(0.1, 1.35, 0);

    return {
      update(t, on) {
        applyJump(ball, BASE_Y, t, on);
        placeDots(on);
      },
      hud(t, on) {
        const s = jumpState(t, on);
        return {
          tag: on ? "放物線(頂点で遅い)" : "等速で上下",
          lines: [
            `高さ ${fmt.num(s.height)} · 縦速度 ${fmt.num(s.velocity)} /s`,
            s.airborne ? `滞空 u ${fmt.num(s.u)}` : "休止中",
          ],
        };
      },
      select: [ball],
      backstage: {
        position: new THREE.Vector3(-6.5, 4.5, 6.5),
        target: new THREE.Vector3(0, 1.2, 0),
      },
    };
  },
};
export default demo;
