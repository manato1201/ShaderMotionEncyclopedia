/* 爆発の破片: 台座の上の塊が爆発し、破片が放射して落ちる様子を見せる。
   比較の off は重力なしの放射。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DEBRIS_COUNT, debrisLoop, debrisOf } from "./three";
import { rockGeometry } from "../../kit/nature";
import { createSprites } from "../../kit/sprites";
import { hash1 } from "../../kit/math";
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
        rockGeometry(1 + (i % 6), 0).scale(d.size * 1.25, d.size * 1.25, d.size * 1.25),
        i % 5 === 0 ? S.mat.matte("#c96a4a") : S.mat.matte("#8d857a"),
      );
      chunk.castShadow = true;
      S.scene.add(chunk);
      chunks.push(chunk);
    }
    // 破片が引く火花と土煙
    const trails = createSprites(DEBRIS_COUNT, "streak", { additive: true });
    const smoke = createSprites(48, "puff");
    for (const x of [trails, smoke]) {
      S.track(x);
      S.scene.add(x);
    }
    const hot = new THREE.Color("#ff9440").multiplyScalar(2);
    const dust = new THREE.Color("#6f665c");
    const at = new THREE.Vector3(), dir = new THREE.Vector3();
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
        for (let i = 0; i < DEBRIS_COUNT; i++) {
          const a = debrisLoop(i, t, on), b = debrisLoop(i, t - 0.04, on);
          at.set(a.pos[0], a.pos[1], a.pos[2]);
          dir.set(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
          const speed = dir.length() / 0.04;
          trails.put(i, at, 0.02, hot, ft > 0 && speed > 0.3 ? Math.max(0, 1 - ft / 1.1) : 0, 0, dir.lengthSq() > 0 ? dir.normalize() : dir.set(0, 1, 0), Math.min(speed * 3.5, 16));
        }
        for (let i = 0; i < 48; i++) {
          const a = hash1(i, 11) * Math.PI * 2, up = hash1(i, 13);
          const k = ft > 0 ? 1 - Math.exp(-ft * 2.6) : 0;
          const reach = (0.35 + hash1(i, 17) * 0.95) * k;
          at.set(Math.cos(a) * reach * (1 - up * 0.5), 0.75 + up * reach * 0.8 + Math.max(ft, 0) * 0.12, Math.sin(a) * reach * (1 - up * 0.5));
          const fade = on && ft > 0 ? Math.max(0, 1 - ft / 2.4) : 0;
          smoke.put(i, at, 0.1 + 0.3 * k * (0.5 + hash1(i, 19)), dust, 0.55 * fade, hash1(i, 23) * 6 + ft * 0.4);
        }
        trails.done();
        smoke.done();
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
