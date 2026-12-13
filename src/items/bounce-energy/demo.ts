/* 弾むたびに低くなる。珊瑚色の球が落下して弾み、横の目盛りの印までしか上がらなくなる。
   比較の off は「同じ高さで弾む」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  BOUNCE_HEIGHT0,
  BOUNCE_LIFT_START,
  BOUNCE_RADIUS,
  BOUNCE_RESTITUTION,
  bounceState,
} from "./three";
import type { Demo } from "../../demos/types";

const SQUASH_HEIGHT = 0.05; // この高さ以下で潰し始める
const SQUASH_MIN = 0.82; // 着地時の縦の倍率

const demo: Demo = {
  id: "bounce-energy",
  still: 0.7, // 1回目の弾みで上がっている途中(目盛りの1段目より低い)
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 52,
      focus: new THREE.Vector3(0.1, 0.9, 0),
    });

    S.scene.add(S.props.mark(0.45, "coral"));

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(BOUNCE_RADIUS, 48, 32),
      S.mat.plastic("coral"),
    );
    ball.castShadow = ball.receiveShadow = true;
    S.scene.add(ball);

    // 高さの目盛り柱。印は球の中心が最高点で届く高さ(半径 + Hk)に置く
    const ruler = new THREE.Group();
    const pole = S.props.block(0.05, 2.25, 0.05, S.mat.matte("graphite"));
    pole.position.x = 0.85;
    ruler.add(pole);
    for (let k = 0; k <= 5; k++) {
      const apex = BOUNCE_HEIGHT0 * BOUNCE_RESTITUTION ** (2 * k);
      const tick = S.props.block(0.3, 0.02, 0.05, S.mat.glow("coral", k === 0 ? 2.2 : 1.2));
      tick.position.set(0.68, BOUNCE_RADIUS + apex - 0.01, 0);
      ruler.add(tick);
    }
    S.scene.add(ruler);

    S.camera.fov = 36;
    S.camera.position.set(2.3, 1.9, 4.4);
    S.target.set(0.15, 0.95, 0);

    return {
      update(t, on) {
        const s = bounceState(t, on);
        // 着地付近で少し潰す(下端は床から height の位置に保つ)。
        // 潰れ量はその回の最高点でも弱めるので、微小な弾み・静止中・持ち上げ中はほぼ丸いまま
        const x = ((t % 6) + 6) % 6;
        const lifting = on && x >= BOUNCE_LIFT_START;
        const depth = lifting
          ? 0
          : (1 - SQUASH_MIN) *
            Math.max(0, 1 - s.height / SQUASH_HEIGHT) *
            Math.min(1, Math.sqrt(s.apex / SQUASH_HEIGHT));
        const squash = 1 - depth;
        const spread = 1 + (1 - squash) * 0.6;
        ball.scale.set(spread, squash, spread);
        ball.position.y = s.height + BOUNCE_RADIUS * squash;
      },
      hud(t, on) {
        const s = bounceState(t, on);
        const lifting = on && ((t % 6) + 6) % 6 >= BOUNCE_LIFT_START;
        return {
          tag: on ? "反発係数で高さが落ちる" : "同じ高さで弾む",
          lines: [
            `高さ ${fmt.num(s.height)} · 弾み ${s.bounce}回目${lifting ? "(持ち上げ中)" : ""}`,
            `最高点 ${fmt.num(s.apex)} · 反発係数 e ${fmt.num(BOUNCE_RESTITUTION)}`,
          ],
        };
      },
      select: [ball],
      backstage: {
        position: new THREE.Vector3(-4.5, 3.5, -4.5),
        target: new THREE.Vector3(0.1, 0.9, 0),
      },
    };
  },
};
export default demo;
