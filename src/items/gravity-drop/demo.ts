/* 自由落下: 台座へ球を落とし、等時間間隔の残像の輪で加速を見せる。
   比較の off は同じ高さ・同じ時間を等速で落ちる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { dropAt, dropLoop, fallTime, type GravityDrop } from "./three";
import type { Demo } from "../../demos/types";

const R = 0.17;
const D: GravityDrop = { height: 1.6, gravity: 3.2 };
const GHOSTS = 8;

const demo: Demo = {
  id: "gravity-drop",
  still: 1.15,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 55, focus: new THREE.Vector3(0, 1, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.25, "amber"));
    const top = ped.userData.top as number;

    // 目盛りの柱と、残像の輪(落下中の等時間の位置)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, D.height + 0.3, 8), S.mat.metal("stone"));
    pole.position.set(-0.62, top + (D.height + 0.3) / 2, 0);
    S.scene.add(pole);
    const rings: THREE.Mesh[] = [];
    for (let k = 0; k < GHOSTS; k++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.035, 0.007, 8, 48), S.mat.glow("amber", 1.5));
      ring.rotation.x = Math.PI / 2;
      S.scene.add(ring);
      rings.push(ring);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), S.mat.ceramic("bone"));
    ball.castShadow = true;
    S.scene.add(ball);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 1.9, 4.6);
    S.target.set(-0.1, top + 0.85, 0);
    return {
      update(t, on) {
        const { y } = dropLoop(t, D, on);
        ball.position.set(0, top + R + y, 0);
        const T = fallTime(D);
        rings.forEach((ring, k) => {
          const g = dropAt((T * (k + 1)) / (GHOSTS + 1), D, on);
          ring.position.set(-0.62, top + R + g.y, 0);
        });
      },
      hud(t, on) {
        const { y, v } = dropLoop(t, D, on);
        return {
          tag: on ? "重力で加速して落ちる" : "等速で落ちる(加速なし)",
          lines: [
            `高さ ${fmt.num(y)} · 速さ ${fmt.num(v)}`,
            on ? `y = h − ½·g·τ² · g ${D.gravity}` : `v = h / T = ${fmt.num(D.height / fallTime(D))}(一定)`,
          ],
        };
      },
      select: [ball],
      backstage: { position: new THREE.Vector3(-4.5, 3, 4), target: new THREE.Vector3(0, 1.2, 0) },
    };
  },
};
export default demo;
