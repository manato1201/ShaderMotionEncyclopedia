/* 球の衝突: レールの上で質量 2 と 1 の球をぶつけ、重い方が止まる様子を見せる。
   比較の off はすり抜ける。速度の矢印は長さが速度に比例する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { collisionLoop, type Collision } from "./three";
import type { Demo } from "../../demos/types";

const R = 0.2;
const C: Collision = { m1: 2, m2: 1, v1: 1.2, v2: -0.6, contact: 0, hitTime: 1.4 };

const demo: Demo = {
  id: "collision-bounce-balls",
  still: 1.75,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 54, focus: new THREE.Vector3(0, 0.5, 0) });
    const rail = S.props.block(4.9, 0.16, 0.7, S.mat.matte("graphite"));
    rail.position.set(0, 0, 0);
    S.scene.add(rail, S.props.mark(0.4, "coral"));
    const top = 0.16;
    const heavy = new THREE.Mesh(new THREE.SphereGeometry(R, 44, 30), S.mat.ceramic("bone"));
    const light = new THREE.Mesh(new THREE.SphereGeometry(R, 44, 30), S.mat.ceramic("coral"));
    heavy.castShadow = light.castShadow = true;
    S.scene.add(heavy, light);
    const arrowGeo = new THREE.ConeGeometry(0.06, 0.18, 20);
    arrowGeo.rotateZ(-Math.PI / 2);
    const arrow1 = new THREE.Mesh(arrowGeo, S.mat.glow("bone", 1.2));
    const arrow2 = new THREE.Mesh(arrowGeo, S.mat.glow("coral", 1.8));
    S.scene.add(arrow1, arrow2);

    S.camera.fov = 34;
    S.camera.position.set(0.6, 1.9, 5.4);
    S.target.set(0, 0.55, 0);
    const placeArrow = (arrow: THREE.Mesh, x: number, v: number) => {
      const len = Math.abs(v) * 0.45;
      arrow.visible = len > 0.03;
      arrow.scale.set(Math.max(len, 0.001) / 0.18, 1, 1); // 円錐の高さ 0.18 を len に合わせる
      arrow.rotation.y = v < 0 ? Math.PI : 0;
      arrow.position.set(x + Math.sign(v) * (R + len / 2 + 0.05), top + R + 0.42, 0);
    };
    return {
      update(t, on) {
        const s = collisionLoop(t, C, on);
        heavy.position.set(s.x1, top + R, 0);
        light.position.set(s.x2, top + R, 0);
        placeArrow(arrow1, s.x1, s.v1);
        placeArrow(arrow2, s.x2, s.v2);
      },
      hud(t, on) {
        const s = collisionLoop(t, C, on);
        return {
          tag: on ? "弾性衝突で速度が変わる" : "すり抜ける(衝突なし)",
          lines: [
            `v1 ${fmt.num(s.v1)} · v2 ${fmt.num(s.v2)}`,
            `運動量 ${fmt.num(C.m1 * s.v1 + C.m2 * s.v2)}(衝突前後で保存・後半は時間反転)`,
          ],
        };
      },
      select: [heavy, light],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 0.5, 0) },
    };
  },
};
export default demo;
