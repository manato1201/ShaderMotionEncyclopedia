/* ゆっくり始まりゆっくり止まる。3 本のレーンを、同じ距離・同じ時間で往復する球。
   下から等速・イーズイン・イーズイン・アウト。比較の off では 3 つとも等速にそろい、
   途中でもぴったり並ぶ。on では両端でだけそろい、途中位置が離れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { EASE_KINDS, HALF_TRAVEL, legPhase, xAt, type EaseKind } from "./three";
import type { Demo } from "../../demos/types";

const LANE_Y = [0.55, 1.35, 2.15]; // 下から等速・イーズイン・イーズイン・アウト
const LANE_COLOR = ["bone", "stone", "amber"] as const;
const LANE_NAME: Record<EaseKind, string> = {
  linear: "等速",
  "ease-in": "イーズイン",
  "ease-in-out": "出入り",
};
const BALL_R = 0.28;

const demo: Demo = {
  id: "slow-in-slow-out",
  // 往路 75% の時刻。x は等速 0.90・イーズイン 0.225・出入り 1.2375 と離れている
  still: 2.0,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 12,
      fogFar: 30,
      shadowExtent: 5,
      focus: new THREE.Vector3(0, 1.2, 0),
    });

    // レーンの棚と、両端の柱
    for (const y of LANE_Y) {
      const rail = S.props.block(4.5, 0.09, 0.56, S.mat.matte("graphite"));
      rail.position.set(0, y - BALL_R - 0.09, 0);
      S.scene.add(rail);
      // 位置を読むための目盛り。両端(x = ±1.8)は差し色にする
      for (const x of [-HALF_TRAVEL, -0.9, 0, 0.9, HALF_TRAVEL]) {
        const end = Math.abs(x) === HALF_TRAVEL;
        const tick = S.props.block(
          0.03,
          0.02,
          0.6,
          end ? S.mat.glow("amber", 1.6) : S.mat.matte("stone"),
        );
        tick.position.set(x, y - BALL_R, 0);
        S.scene.add(tick);
      }
    }
    for (const x of [-2.18, 2.18]) {
      const post = S.props.block(0.12, 2.42, 0.5, S.mat.matte("graphite"));
      post.position.set(x, 0, 0);
      S.scene.add(post);
    }

    const balls = EASE_KINDS.map((kind, i) => {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(BALL_R, 48, 32),
        S.mat.ceramic(LANE_COLOR[i]!),
      );
      ball.castShadow = true;
      ball.receiveShadow = true;
      ball.position.set(-HALF_TRAVEL, LANE_Y[i]!, 0);
      ball.userData.kind = kind;
      S.scene.add(ball);
      return ball;
    });

    S.camera.position.set(0.7, 2.0, 5.9);
    S.camera.fov = 40;
    S.target.set(0, 1.3, 0);

    return {
      update(t, on) {
        for (const ball of balls) {
          ball.position.x = xAt(t, ball.userData.kind as EaseKind, on);
        }
        S.camera.position.set(0.7, 2.0, 5.9);
        S.camera.fov = 40;
        S.target.set(0, 1.3, 0);
      },
      hud(t, on) {
        const phase = legPhase(t);
        const section = phase.holding
          ? "静止"
          : phase.returning
            ? "復路"
            : "往路";
        const xs = EASE_KINDS.map(
          (kind) => `${LANE_NAME[kind]} ${fmt.num(xAt(t, kind, on))}`,
        ).join(" · ");
        return {
          tag: on
            ? "出入りを遅く(下から等速・イーズイン・出入り)"
            : "等速(3 つとも同じ)",
          lines: [`区間 ${section} · 進み ${fmt.pct(phase.u)}`, xs],
        };
      },
      select: [balls[2]!],
      backstage: {
        position: new THREE.Vector3(-6.5, 4.5, 6.5),
        target: new THREE.Vector3(0, 1.2, 0),
      },
    };
  },
};
export default demo;
