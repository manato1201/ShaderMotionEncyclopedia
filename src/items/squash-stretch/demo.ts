/* つぶれと伸び: 目盛りの板の前で、珊瑚色の球がその場で弾む。
   on は落ちる・上がる速さに合わせて縦に伸び、着地の間はつぶれる(体積は保つ)。off は形が変わらない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { bouncePose, type Bounce } from "./three";
import type { Demo } from "../../demos/types";

const B: Bounce = {
  radius: 0.32,
  height: 1.5,
  air: 0.88,
  contact: 0.12,
  stretch: 0.35,
  squash: 0.42,
};

const demo: Demo = {
  id: "squash-stretch",
  still: 0.94,
  setup(S) {
    S.studio({
      keyAzimuth: -30,
      keyElevation: 50,
      focus: new THREE.Vector3(0, 0.8, 0),
    });

    // 目盛りの板(高さ 0.5 ごとに細い光の線)
    const board = S.props.block(3.2, 2.6, 0.12, S.mat.matte("graphite"));
    board.position.z = -1.2;
    S.scene.add(board);
    const tick = S.mat.glow("stone", 0.9);
    for (let k = 1; k <= 4; k++) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(k % 2 === 0 ? 2.8 : 1.4, 0.012, 0.012), tick);
      l.position.set(0, k * 0.5, -1.13);
      S.scene.add(l);
    }

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(B.radius, 64, 48),
      S.mat.ceramic("coral"),
    );
    ball.castShadow = true;
    ball.receiveShadow = true;
    S.scene.add(ball, S.props.mark(0.55, "coral"));

    S.camera.fov = 32;
    S.camera.position.set(0.5, 1.25, 5.4);
    S.target.set(0, 1.0, 0);

    return {
      update(t, on) {
        const p = bouncePose(t, B, on);
        ball.position.y = p.y;
        ball.scale.set(p.sxz, p.sy, p.sxz);
      },
      hud(t, on) {
        const p = bouncePose(t, B, on);
        return {
          tag: on ? "速さで伸び、着地でつぶれる" : "形が変わらない",
          lines: [
            `sy ${fmt.num(p.sy)} · sx = sz ${fmt.num(p.sxz)}`,
            `体積の比 ${fmt.num(p.sy * p.sxz * p.sxz, 3)} · 高さ ${fmt.num(p.y - B.radius * p.sy)}`,
          ],
        };
      },
      select: [ball],
      backstage: {
        position: new THREE.Vector3(5, 3, 4),
        target: new THREE.Vector3(0, 0.9, -0.3),
      },
    };
  },
};
export default demo;
