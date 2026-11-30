/* 弾んで止まる: 台座の天面へ球を落とす。on は反発係数 0.62 で弾むたびに低くなり、約 2.4 秒で止まる。
   off は反発係数 1(同じ高さで弾み続ける)。横の細い輪は、on の頂点の高さ h0 · e^(2n) の目安。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { dropLoop, settleTime, type Drop } from "./three";
import type { Demo } from "../../demos/types";

const R = 0.18;
const ON: Drop = { height: 1.6, restitution: 0.62, gravity: 9.8 };
const OFF: Drop = { ...ON, restitution: 1 };

const demo: Demo = {
  id: "bounce-decay",
  still: 1.25,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 55,
      focus: new THREE.Vector3(0, 1, 0),
    });
    const ped = S.props.pedestal(0.8, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.25, "amber"));
    const top = ped.userData.top as number;

    // 頂点の高さの目安(n = 0〜3)。球の横に小さな輪
    const tick = S.mat.glow("amber", 1.6);
    for (let n = 0; n < 4; n++) {
      const h = ON.height * Math.pow(ON.restitution, 2 * n);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 8, 48), tick);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-0.55, top + h + R, 0);
      S.scene.add(ring);
    }
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, ON.height + R, 8),
      S.mat.metal("stone"),
    );
    pole.position.set(-0.55, top + (ON.height + R) / 2, 0);
    S.scene.add(pole);

    const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), S.mat.ceramic("bone"));
    ball.castShadow = true;
    S.scene.add(ball);

    S.camera.fov = 34;
    S.camera.position.set(2.3, 1.7, 4.4);
    S.target.set(-0.1, top + 0.8, 0);

    return {
      update(t, on) {
        const { y } = dropLoop(t, on ? ON : OFF);
        ball.position.set(0, top + R + y, 0);
      },
      hud(t, on) {
        const d = on ? ON : OFF;
        const { y, n } = dropLoop(t, d);
        const peak = n >= 0 ? d.height * Math.pow(d.restitution, 2 * n) : 0;
        return {
          tag: on ? `反発係数 e = ${ON.restitution}` : "反発係数 e = 1(弾み続ける)",
          lines: [
            `高さ ${fmt.num(y)} · ${n < 0 ? "止まった" : `${n} 回目 · 頂点 ${fmt.num(peak)}`}`,
            on ? `止まるまで ${fmt.sec(settleTime(ON))} · 頂点 = h0 · e^(2n)` : "頂点 = h0(いつまでも同じ)",
          ],
        };
      },
      select: [ball],
      backstage: {
        position: new THREE.Vector3(-4.5, 3, 4),
        target: new THREE.Vector3(0, 1.2, 0),
      },
    };
  },
};
export default demo;
