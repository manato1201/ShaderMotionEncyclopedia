/* 爆発の破片: 台座の上の塊が爆発し、破片が放射して落ちる様子を見せる。
   比較の off は重力なしの放射。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DEBRIS_COUNT, debrisLoop, debrisOf } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "explosion-debris",
  still: 1.75,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 54, focus: new THREE.Vector3(0, 0.7, 0) });
    const ped = S.props.pedestal(0.75, 0.55, "coral");
    S.scene.add(ped, S.props.mark(1.5, "coral"));
    const chunks: THREE.Mesh[] = [];
    for (let i = 0; i < DEBRIS_COUNT; i++) {
      const d = debrisOf(i);
      const chunk = new THREE.Mesh(
        new THREE.TetrahedronGeometry(d.size * 1.7),
        i % 5 === 0 ? S.mat.ceramic("coral") : S.mat.ceramic("bone"),
      );
      chunk.castShadow = true;
      S.scene.add(chunk);
      chunks.push(chunk);
    }
    // 中心の閃光の輪
    const flash = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 10, 72), S.mat.glow("coral", 2.6));
    flash.rotation.x = Math.PI / 2;
    flash.position.y = 0.85;
    S.scene.add(flash);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.2, 5.2);
    S.target.set(0, 0.8, 0);
    return {
      update(t, on) {
        chunks.forEach((chunk, i) => {
          const s = debrisLoop(i, t, on);
          chunk.position.set(s.pos[0], s.pos[1], s.pos[2]);
          chunk.rotation.set(s.angle, s.angle * 0.7, s.angle * 0.4);
        });
        const x = ((t % 5) + 5) % 5;
        const ft = x - 1.2;
        const r = ft > 0 && ft < 0.7 ? 0.2 + ft * 2.6 : 0.001;
        flash.scale.set(r, r, 1);
        flash.visible = ft > 0 && ft < 0.7;
      },
      hud(t, on) {
        const x = ((t % 5) + 5) % 5;
        return {
          tag: on ? "重力で弧を描いて落ちる" : "重力なしで放射する",
          lines: [
            `破片 ${DEBRIS_COUNT} 個 · 初速 1.2〜2.6`,
            x < 1.2 ? "爆発まで構える" : `爆発から ${fmt.sec(Math.max(x - 1.2, 0))}`,
          ],
        };
      },
      select: chunks.slice(0, 3),
      backstage: { position: new THREE.Vector3(-4.5, 3.4, 4), target: new THREE.Vector3(0, 0.7, 0) },
    };
  },
};
export default demo;
