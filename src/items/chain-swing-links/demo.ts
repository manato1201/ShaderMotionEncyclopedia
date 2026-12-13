/* 鎖の揺れ: 門形の枠から輪の鎖を吊り、波が下へ走る様子を見せる。
   比較の off は棒のように一体で振れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { linkAt, LINK_COUNT, type ChainSwing } from "./three";
import type { Demo } from "../../demos/types";

const C: ChainSwing = { ampDeg: 28, lag: 0.22, step: 0.12, loop: 5 };

const demo: Demo = {
  id: "chain-swing-links",
  still: 1.3,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 56, focus: new THREE.Vector3(0, 1.2, 0) });
    const frame = S.props.gantry(2.7, 2.5, "violet");
    S.scene.add(frame, S.props.mark(1.2, "violet"));
    const barY = frame.userData.barY as number;

    const links: THREE.Mesh[] = [];
    for (let k = 0; k < LINK_COUNT; k++) {
      const link = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.02, 12, 32),
        k === LINK_COUNT - 1 ? S.mat.ceramic("violet") : S.mat.metal("stone"),
      );
      link.castShadow = true;
      S.scene.add(link);
      links.push(link);
    }

    S.camera.fov = 34;
    S.camera.position.set(1.7, 2.0, 5.3);
    S.target.set(0, 1.45, 0);
    return {
      update(t, on) {
        links.forEach((link, k) => {
          const s = linkAt(k, t, C, on);
          link.position.set(s.pos[0], barY + s.pos[1], 0);
          link.rotation.set(0, k % 2 === 0 ? 0 : Math.PI / 2, s.angle);
        });
      },
      hud(t, on) {
        const head = linkAt(0, t, C, on);
        const tail = linkAt(LINK_COUNT - 1, t, C, on);
        return {
          tag: on ? "輪ごとに遅れてうねる" : "棒のように一体で振れる",
          lines: [
            `先頭の角度 ${fmt.deg((head.angle * 180) / Math.PI, 0)} · 先端 ${fmt.deg((tail.angle * 180) / Math.PI, 0)}`,
            on ? `輪ごとの遅れ ${fmt.num(C.lag)} rad` : "遅れ 0 rad",
          ],
        };
      },
      select: [links[LINK_COUNT - 1]!],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 1.4, 0) },
    };
  },
};
export default demo;
