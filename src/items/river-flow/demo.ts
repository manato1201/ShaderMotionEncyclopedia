/* 川の流れ。岩と岸の間を流れる川面の板。比較の off は「流れない水面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RIVER_LOOP, createRiverFlowMaterial } from "./three";
import { grassField, terrain } from "../../kit/dressing";
import { pineGeometries, rockGeometry } from "../../kit/nature";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "river-flow",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 52, focus: new THREE.Vector3(0, 0.2, 0) });
    const mat = studio.bind(createRiverFlowMaterial());
    const river = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.95, 1, 1), mat);
    river.rotation.x = -Math.PI / 2;
    river.position.y = 0.02;
    river.receiveShadow = true;
    S.scene.add(river);
    // 岸: なだらかな土手に草と岩と松
    const bankY = (z: number) => -0.05 + 0.4 * THREE.MathUtils.smoothstep(Math.abs(z), 0.72, 1.35);
    const ground = terrain(16, 10, (x, z) => bankY(z + 0.07 * Math.sin(x * 2.3)) + 0.035 * Math.sin(x * 2.1 + z * 3) * THREE.MathUtils.smoothstep(Math.abs(z), 0.9, 1.4), "#4f5c38");
    S.scene.add(ground);
    S.scene.add(S.track(grassField(3200, (a, b) => {
      const x = -4.5 + a * 9, z = (b - 0.5) * 5.4;
      return Math.abs(z) < 1.05 ? null : [x, bankY(z + 0.07 * Math.sin(x * 2.3)) - 0.01, z];
    }, "#7d9a48", 0.17)));
    const stone = S.mat.matte("#55514a");
    for (const side of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const rock = new THREE.Mesh(rockGeometry(i % 5 + 1, 1), stone);
        const s = 0.07 + hash1(i, side + 3) * 0.13;
        rock.scale.setScalar(s);
        rock.position.set(-3.2 + i * 0.42 + hash1(i, 9) * 0.2, 0.03 + s * 0.3, side * (0.86 + hash1(i, side + 5) * 0.28));
        rock.rotation.y = i * 1.7;
        rock.castShadow = rock.receiveShadow = true;
        S.scene.add(rock);
      }
      const { trunk, foliage } = pineGeometries();
      const bark = S.mat.matte("#4a3826"), needles = S.mat.matte("#2f5a3c");
      for (let i = 0; i < 9; i++) {
        const tree = new THREE.Group();
        tree.add(new THREE.Mesh(trunk, bark), new THREE.Mesh(foliage, needles));
        const tx = -3.6 + i * 0.9 + hash1(i, side + 7) * 0.4;
        if (side > 0 && Math.abs(tx - 0.3) < 2.0) continue; // 手前の正面は空けて川を見せる
        tree.position.set(tx, 0.33, side * (1.55 + hash1(i, side + 8) * 0.9));
        tree.scale.setScalar(side > 0 ? 0.34 + hash1(i, 12) * 0.2 : 0.6 + hash1(i, 13) * 0.45);
        tree.rotation.y = i * 2.1;
        tree.traverse((o) => (o.castShadow = o.receiveShadow = true));
        S.scene.add(tree);
      }
    }
    // 川の中の岩(泡の出どころ。シェーダーの岩位置と合わせる)
    for (const [x, z, r] of [[-0.9, -0.25, 0.24], [1.15, 0.3, 0.28]] as const) {
      const rock = new THREE.Mesh(rockGeometry(Math.round(r * 20), 2), stone);
      rock.scale.setScalar(r * 0.95);
      rock.position.set(x, 0.05, z);
      rock.castShadow = true;
      S.scene.add(rock);
    }
    S.camera.fov = 34;
    S.camera.position.set(0.4, 2.6, 4.4);
    S.target.set(0, 0.1, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "下流へ筋と泡が流れる" : "流れない水面",
          lines: [
            `t ${fmt.sec(((t % RIVER_LOOP) + RIVER_LOOP) % RIVER_LOOP)} / ${RIVER_LOOP}s`,
            on ? `flow 6 cycles/loop · foam ${fmt.num(u.uFoam!.value)}` : "flow 0 · foam 薄く固定",
          ],
        };
      },
      select: [river],
      uniforms: [
        { key: "uFoam", label: "泡の濃さ", min: 0, max: 1.5, step: 0.05, value: 0.75, digits: 2, apply: (v) => (u.uFoam!.value = v) },
      ],
    };
  },
};
export default demo;
