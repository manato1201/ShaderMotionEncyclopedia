/* マッチカット。中央の輪は同じ位置・大きさで回り続け、3.0s で背景だけが入れ替わる。
   比較の off は「切り替える(輪の位置と大きさもずれる)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { CUT, ringAngle, sceneIndex } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "match-cut",
  still: 3.4,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 45, shadowExtent: 8 });

    // 背景A: 柱とマネキン
    const bgA = new THREE.Group();
    for (const x of [-2.0, 2.0]) {
      const c = S.props.column(3.2);
      c.position.set(x, 0, -1.4);
      bgA.add(c);
    }
    const fig = S.props.figure("bone");
    fig.position.set(-1.1, 0, -0.6);
    bgA.add(fig);

    // 背景B: 門と台座
    const bgB = new THREE.Group();
    const gate = S.props.gantry(4.2, 2.6, "teal");
    gate.position.set(0, 0, -1.5);
    bgB.add(gate);
    const ped = S.props.pedestal(0.7, 0.5, "teal");
    ped.position.set(1.2, 0, -0.5);
    bgB.add(ped);
    S.scene.add(bgA, bgB);

    // 主役: 回る輪と、回転が分かる目印の球
    const ring = new THREE.Group();
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.07, 16, 72),
      S.mat.glow("amber", 1.6),
    );
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 24, 18),
      S.mat.ceramic("coral"),
    );
    bead.position.set(0.55, 0, 0);
    ring.add(torus, bead);
    ring.position.set(0, 1.5, 0);
    S.scene.add(ring, S.props.mark(0.8, "amber"));

    S.camera.position.set(0, 1.7, 6.4);
    S.camera.fov = 42;
    S.target.set(0, 1.3, 0);

    return {
      update(t, on) {
        const scene = sceneIndex(t);
        bgA.visible = scene === 0;
        bgB.visible = scene === 1;
        ring.rotation.z = ringAngle(t);
        if (on || scene === 0) {
          ring.position.set(0, 1.5, 0);
          ring.scale.setScalar(1);
        } else {
          // off: 切り替え後に位置と大きさがずれる
          ring.position.set(0.85, 1.85, 0);
          ring.scale.setScalar(1.35);
        }
      },
      hud(t, on) {
        const scene = sceneIndex(t);
        return {
          tag: on ? "似た形でつなぐ" : "切り替える(形も位置もずれる)",
          lines: [
            `カット ${scene === 0 ? "A" : "B"} · 切り替え ${fmt.sec(CUT)}`,
            `輪の角度 ${fmt.deg(THREE.MathUtils.radToDeg(ringAngle(t)) % 360)}`,
          ],
        };
      },
      select: [ring],
    };
  },
};
export default demo;
