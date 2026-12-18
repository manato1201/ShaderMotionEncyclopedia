/* 川の流れ。岩と岸の間を流れる川面の板。比較の off は「流れない水面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RIVER_LOOP, createRiverFlowMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "river-flow",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 52, focus: new THREE.Vector3(0, 0.2, 0) });
    const mat = studio.bind(createRiverFlowMaterial());
    const river = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.7, 1, 1), mat);
    river.rotation.x = -Math.PI / 2;
    river.position.y = 0.02;
    river.receiveShadow = true;
    S.scene.add(river);
    // 岸: 土手の箱と岩、松
    for (const side of [-1, 1]) {
      const bank = S.props.block(4.8, 0.34, 0.9, S.mat.matte("#3d4a38"));
      bank.position.set(0, 0, side * 1.28);
      S.scene.add(bank);
      for (let i = 0; i < 7; i++) {
        const rock = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 3) * 0.05, 20, 14), S.mat.matte("stone"));
        rock.scale.y = 0.62;
        rock.position.set(-2.1 + i * 0.7, 0.3, side * (1.05 + (i % 2) * 0.22));
        rock.castShadow = true;
        S.scene.add(rock);
      }
      for (let i = 0; i < 5; i++) {
        const pine = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.4, 10), S.mat.matte("#4a3826"));
        trunk.position.y = 0.2;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.95, 14), S.mat.matte("#2e5238"));
        crown.position.y = 0.85;
        crown.castShadow = true;
        pine.add(trunk, crown);
        pine.position.set(-2.0 + i * 1.0, 0.34, side * 1.45);
        S.scene.add(pine);
      }
    }
    // 川の中の岩(泡の出どころ。シェーダーの岩位置と合わせる)
    for (const [x, z, r] of [[-0.9, -0.25, 0.24], [1.15, 0.3, 0.28]] as const) {
      const rock = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), S.mat.matte("stone"));
      rock.scale.y = 0.55;
      rock.position.set(x, 0.03, z);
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
