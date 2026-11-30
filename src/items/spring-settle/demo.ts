/* ばねで止まる: 台座の上の「浮かぶ位置」(光の輪)へ、上から角丸の箱が降りてきて止まる。
   on は減衰ばね(行き過ぎて輪の下まで沈み、揺れ戻って止まる)。off はイージング(outCubic)で行き過ぎずに止まる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applySettle, overshoot, settle, type Drop } from "./three";
import type { Demo } from "../../demos/types";

const SIZE = 0.6;

const demo: Demo = {
  id: "spring-settle",
  still: 1.0,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 58,
      focus: new THREE.Vector3(0, 1, 0),
    });
    const ped = S.props.pedestal(0.75, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.2, "teal"));
    const top = ped.userData.top as number;

    const D: Drop = { rest: top + 0.85, height: 2.0, freq: 1.4, damping: 0.32 };

    // 浮かぶ位置の目印(箱の中心の高さに水平の光の輪)
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.008, 8, 128),
      S.mat.glow("teal", 2.2),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = D.rest + SIZE / 2;
    S.scene.add(ring);

    const box = S.props.block(SIZE, SIZE, SIZE, S.mat.ceramic("bone"));
    const holder = new THREE.Group();
    box.position.y = 0;
    holder.add(box);
    S.scene.add(holder);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.0, 4.6);
    S.target.set(0, top + 0.95, 0);

    return {
      update(t, on) {
        applySettle(holder, D, settle(t, D, on));
      },
      hud(t, on) {
        const s = settle(t, D, on);
        return {
          tag: on ? "減衰ばね(行き過ぎて戻る)" : "イージング(outCubic 1.1s)",
          lines: [
            `止まる位置まで ${fmt.num(D.height * (1 - s))} · 回転 ${fmt.deg(-90 * (1 - s), 1)}`,
            on
              ? `ζ ${D.damping} · f ${D.freq}Hz · 行き過ぎ ${fmt.pct(overshoot(D.damping))}`
              : "行き過ぎ 0%",
          ],
        };
      },
      select: [box],
      backstage: {
        position: new THREE.Vector3(5.5, 3.5, -4.5),
        target: new THREE.Vector3(0, 1.4, 0),
      },
    };
  },
};
export default demo;
