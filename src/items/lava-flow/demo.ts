/* 溶岩流。比較の off は「冷えて固まった黒い岩」、on は「割れ目から光る溶岩の流れ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LAVA_FLOW_LOOP, createLavaFlowMaterial } from "./three";
import { createSprites } from "../../kit/sprites";
import { rockGeometry } from "../../kit/nature";
import { hash1, mod } from "../../kit/math";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "lava-flow",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createLavaFlowMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.8, 1, 1), mat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.02; S.scene.add(ground);
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -1.7 + (i >> 1) * 0.55;
      const x = side * (1.55 + 0.35 * Math.sin(i * 2.7));
      const s = 0.3 + 0.16 * ((i * 37) % 5) / 5;
      const rock = new THREE.Mesh(rockGeometry(i + 1, 2).scale(s * 1.15, s * 1.3, s * 1.15), S.mat.matte("#2a2320"));
      rock.position.set(x, s * 0.5, z); rock.rotation.set(i * 1.3, i * 2.1, 0.3);
      rock.castShadow = true; rock.receiveShadow = true; S.scene.add(rock);
    }
    for (let i = 0; i < 60; i++) {
      const side = i % 2 ? 1 : -1;
      const rock = new THREE.Mesh(rockGeometry(i % 7 + 1, 1), S.mat.matte("#1c1716"));
      const s = 0.07 + hash1(i, 8) * 0.16;
      rock.scale.setScalar(s);
      rock.position.set(side * (1.25 + hash1(i, 9) * 1.6), s * 0.35, -1.9 + hash1(i, 10) * 3.8);
      rock.rotation.y = i;
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    // 立ちのぼる火の粉と熱い煙
    const embers = createSprites(80, "glow", { additive: true });
    const fumes = createSprites(24, "puff");
    for (const x of [embers, fumes]) {
      S.track(x);
      S.scene.add(x);
    }
    const hot = new THREE.Color("#ff7a20").multiplyScalar(2), smoke = new THREE.Color("#2b2321");
    const at = new THREE.Vector3();
    const subject = ground;
    S.camera.fov = 38; S.camera.position.set(2.6, 3.0, 4.6); S.target.set(0, 0.1, -0.2);
    const extraUpdate = (t: number, on: boolean) => {
      for (let i = 0; i < 80; i++) {
        const age = mod((t / 6) * (2 + (i % 2)) + hash1(i, 11), 1);
        at.set((hash1(i, 12) - 0.5) * 2.2 + Math.sin(age * 7 + i) * 0.1, 0.08 + age * (0.5 + hash1(i, 13) * 1.1), -1.7 + hash1(i, 14) * 3.4);
        embers.put(i, at, 0.018 * (1 - age * 0.5), hot, on ? Math.sin(Math.PI * age) : 0);
      }
      for (let i = 0; i < 24; i++) {
        const age = mod(t / 6 + hash1(i, 15), 1);
        at.set((hash1(i, 16) - 0.5) * 2.4, 0.2 + age * 1.5, -1.8 + hash1(i, 17) * 3.0);
        fumes.put(i, at, 0.18 + 0.4 * age, smoke, on ? 0.28 * Math.sin(Math.PI * age) : 0, age + i);
      }
      embers.done();
      fumes.done();
    };
    const hudLines = (_t: number, on: boolean) => [
      on ? `heat ${fmt.num(u.uAmount!.value, 1)} · 流れ 2周期/loop` : "冷却済み · 熱量 0",
    ];

    return {
      update(t, on) {
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
        }
        extraUpdate(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "割れ目から光る溶岩の流れ" : "冷えて固まった黒い岩",
          lines: [
            `t ${fmt.sec(((t % LAVA_FLOW_LOOP) + LAVA_FLOW_LOOP) % LAVA_FLOW_LOOP)} / ${LAVA_FLOW_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "熱量", min: 0.2, max: 2.2, step: 0.05, value: 1.2, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;
