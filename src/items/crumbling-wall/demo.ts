/* 崩れる壁: れんがの壁に衝撃を与え、崩れの波が伝わる様子を見せる。
   比較の off は一斉に崩れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { brickLoop, BRICK_H, BRICK_W, WALL_COLS, WALL_ROWS } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "crumbling-wall",
  still: 1.9,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 54, focus: new THREE.Vector3(0, 0.6, 0) });
    S.scene.add(S.props.mark(1.9, "amber"));
    const bricks: { mesh: THREE.Mesh; col: number; row: number }[] = [];
    for (let row = 0; row < WALL_ROWS; row++) {
      for (let col = 0; col < WALL_COLS; col++) {
        const mesh = S.props.block(BRICK_W - 0.02, BRICK_H - 0.02, 0.24,
          (row + col) % 7 === 0 ? S.mat.ceramic("amber") : S.mat.ceramic("bone"));
        mesh.geometry.translate(0, -(BRICK_H - 0.02) / 2, 0); // 中心を原点に
        S.scene.add(mesh);
        bricks.push({ mesh, col, row });
      }
    }
    // 衝撃点の印
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 18), S.mat.glow("amber", 2.2));
    hit.position.set(-1.7, 0.12, 0.25);
    S.scene.add(hit);

    S.camera.fov = 34;
    S.camera.position.set(1.8, 1.9, 5.6);
    S.target.set(0.1, 0.6, 0);
    return {
      update(t, on) {
        for (const b of bricks) {
          const s = brickLoop(b.col, b.row, t, on);
          b.mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
          b.mesh.rotation.z = -s.angle;
          b.mesh.rotation.x = s.angle * 0.35;
        }
        const x = ((t % 7) + 7) % 7;
        hit.visible = x > 0.55 && x < 1.3;
      },
      hud(t, on) {
        const x = ((t % 7) + 7) % 7;
        return {
          tag: on ? "衝撃点から遅れて崩れる" : "一斉に崩れる",
          lines: [
            `れんが ${WALL_COLS * WALL_ROWS} 個 · 伝播 2.2 /s`,
            x < 0.7 ? "衝撃まで構える" : `衝撃から ${fmt.sec(Math.max(x - 0.7, 0))}`,
          ],
        };
      },
      select: bricks.slice(0, 4).map((b) => b.mesh),
      backstage: { position: new THREE.Vector3(-4.5, 3.4, 4), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
