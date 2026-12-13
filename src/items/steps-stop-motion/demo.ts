/* コマ送りで進む(ステップ)。レールの上を箱が進み、床の目盛り(等間隔の時刻の位置)が速さの変化を示す。
   比較の off は「滑らかに進む」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DIST, FROM_X, easeU, progressAt, speedAt, xAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "steps-stop-motion",
  still: 1.9,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 0.5, 0) });
    const rail = S.props.block(4.4, 0.08, 0.7, S.mat.matte("graphite"));
    rail.position.y = 0;
    S.scene.add(rail);
    // 等間隔の時刻における位置の目盛り
    for (let i = 0; i <= 8; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.55), S.mat.glow("violet", 1.6));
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
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.64), S.mat.glow("violet", 2.2));
    stripe.position.y = 0.55;
    hero.add(body, stripe);
    S.scene.add(hero);
    S.camera.fov = 36;
    S.camera.position.set(0.4, 2.2, 5.2);
    S.target.set(0, 0.55, 0);
    return {
      update(t, on) {
        hero.position.x = xAt(t, on);
        hero.rotation.z = 0.08 * ((Math.floor(progressAt(t, on) * 8) % 2) * 2 - 1);
      },
      hud(t, on) {
        return {
          tag: on ? "8 コマで切り替える" : "滑らかに進む",
          lines: [
            `位置 ${fmt.num(xAt(t, on))} · 進み ${fmt.pct(progressAt(t, on))}`,
            on ? "1 コマ 0.3s · 0.4 ずつ跳び、間の位置には現れない" : `速さ ${fmt.num(speedAt(t, on))} /s · 滑らかに進む`,
          ],
        };
      },
      select: [hero],
      backstage: { position: new THREE.Vector3(-4.5, 3.4, 4.2), target: new THREE.Vector3(0, 0.5, 0) },
    };
  },
};
export default demo;
