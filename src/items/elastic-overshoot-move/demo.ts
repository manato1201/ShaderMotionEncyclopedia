/* 弾んで行き過ぎる(弾性)。レールの上を箱が進み、床の目盛り(等間隔の時刻の位置)が速さの変化を示す。
   比較の off は「行き過ぎずに止まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DIST, FROM_X, easeU, progressAt, speedAt, xAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "elastic-overshoot-move",
  still: 0.95, /* 最初の行き過ぎが最大になる時刻 */
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 0.5, 0) });
    const rail = S.props.block(4.4, 0.08, 0.7, S.mat.matte("graphite"));
    rail.position.y = 0;
    S.scene.add(rail);
    // 等間隔の時刻における位置の目盛り
    for (let i = 0; i <= 8; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.55), S.mat.glow("amber", 1.6));
      tick.position.set(FROM_X + DIST * easeU(i / 8, true), 0.095, 0);
      S.scene.add(tick);
    }
    // 始点と終点の門
    for (const gx of [FROM_X, FROM_X + DIST]) {
      const gate = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 12, 48), S.mat.metal("stone"));
      gate.position.set(gx, 0.62, 0);
      gate.rotation.y = Math.PI / 2;
      gate.castShadow = true;
      S.scene.add(gate);
    }
    const hero = new THREE.Group();
    const body = S.props.block(0.62, 0.62, 0.62, S.mat.ceramic("bone"));
    body.position.y = 0.08;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.64), S.mat.glow("amber", 2.2));
    stripe.position.y = 0.55;
    hero.add(body, stripe);
    S.scene.add(hero);
    S.camera.fov = 36;
    S.camera.position.set(0.4, 2.2, 5.2);
    S.target.set(0, 0.55, 0);
    return {
      update(t, on) {
        hero.position.x = xAt(t, on);
        hero.rotation.z = -0.06 * Math.sin(progressAt(t, on) * Math.PI);
      },
      hud(t, on) {
        return {
          tag: on ? "弾んで行き過ぎる" : "行き過ぎずに止まる",
          lines: [
            `位置 ${fmt.num(xAt(t, on))} · 進み ${fmt.pct(progressAt(t, on))}`,
            `速さ ${fmt.num(speedAt(t, on))} /s · ${on ? "目標を通り過ぎて戻る" : "行き過ぎずに止まる"}`,
          ],
        };
      },
      select: [hero],
      backstage: { position: new THREE.Vector3(-4.5, 3.4, 4.2), target: new THREE.Vector3(0, 0.5, 0) },
    };
  },
};
export default demo;
