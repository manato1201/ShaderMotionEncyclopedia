/* 重さの表現。大きい箱(重い・左)と小さい箱(軽い・右)を同じ高さまで持ち上げる。
   比較の off は「同じ動き」(同じ時刻・同じイージング・沈みなし)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  HEAVY_SIZE,
  LIFT_HEIGHT,
  LIGHT_SIZE,
  weightLift,
  type LiftState,
} from "./three";
import type { Demo } from "../../demos/types";

const HEAVY_X = -1.15;
const LIGHT_X = 1.15;

const demo: Demo = {
  id: "weight-lift",
  still: 1.7,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 46, shadowExtent: 5 });

    // 主役: 重い大きい箱と軽い小さい箱(原点は底面の中心)
    const heavy = S.props.block(
      HEAVY_SIZE,
      HEAVY_SIZE,
      HEAVY_SIZE,
      S.mat.metal("graphite"),
    );
    heavy.position.x = HEAVY_X;
    const light = S.props.block(
      LIGHT_SIZE,
      LIGHT_SIZE,
      LIGHT_SIZE,
      S.mat.plastic("amber"),
    );
    light.position.x = LIGHT_X;
    const heavyMark = S.props.mark(0.85, "amber");
    heavyMark.position.x = HEAVY_X;
    const lightMark = S.props.mark(0.45, "amber");
    lightMark.position.x = LIGHT_X;
    S.scene.add(heavy, light, heavyMark, lightMark);

    // 到達の高さを示す細い線(箱の底がここまで上がる)
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.015, 0.015),
      S.mat.glow("amber", 1.6),
    );
    line.position.set(0, LIFT_HEIGHT, -0.95);
    S.scene.add(line);
    for (const x of [-1.8, 1.8]) {
      const post = S.props.block(0.06, LIFT_HEIGHT, 0.06, S.mat.matte("stone"));
      post.position.set(x, 0, -0.95);
      S.scene.add(post);
    }

    S.camera.position.set(0.6, 2.0, 6.4);
    S.camera.fov = 42;
    S.target.set(0, 1.05, 0);

    const apply = (box: THREE.Mesh, s: LiftState) => {
      box.position.y = s.y;
      box.scale.y = s.squash;
      // 沈んだぶん横へ広げて、体積が大きく変わらないようにする
      const widen = 1 + (1 - s.squash) * 0.5;
      box.scale.x = widen;
      box.scale.z = widen;
    };

    return {
      update(t, on) {
        const s = weightLift(t, on);
        apply(heavy, s.heavy);
        apply(light, s.light);
      },
      hud(t, on) {
        const s = weightLift(t, on);
        const sinkHeavy = (1 - s.heavy.squash) * HEAVY_SIZE;
        const sinkLight = (1 - s.light.squash) * LIGHT_SIZE;
        return {
          tag: on ? "重い物は遅く、沈んで、ゆっくり止まる" : "同じ動き",
          lines: [
            `重い 高さ ${fmt.num(s.heavy.y)} · 沈み ${fmt.num(sinkHeavy)}`,
            `軽い 高さ ${fmt.num(s.light.y)} · 沈み ${fmt.num(sinkLight)}`,
            on ? "到達 軽い 1.6s · 重い 3.0s" : "到達 どちらも 2.2s",
          ],
        };
      },
      select: [heavy, light],
    };
  },
};
export default demo;
