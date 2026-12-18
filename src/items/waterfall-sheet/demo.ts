/* 滝のシート(流れる縦の筋の幕)。比較の off は「止まった半透明の幕」、on は「筋が下へ流れる幕」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWaterfallSheetMaterial, createWaterfallSheetMesh } from "./three";
import { cliff } from "../../kit/dressing";
import { createWaterMaterial } from "../../kit/water";
import { createSprites } from "../../kit/sprites";
import { rockGeometry } from "../../kit/nature";
import { hash1, mod } from "../../kit/math";
import type { Demo } from "../../demos/types";


const demo: Demo = {
  id: "waterfall-sheet",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    // 岩の崖、落ち口の張り出し、水をためる滝つぼ
    const back = cliff(2.3, 2.9, 0.8, "#4d4a45", 2);
    back.position.set(0, 0, -0.85);
    const lip = cliff(1.9, 0.42, 1.0, "#57534c", 7);
    lip.position.set(0, 2.55, -0.62);
    const left = cliff(0.9, 2.5, 1.2, "#4a4742", 4);
    left.position.set(-1.3, 0, -0.4);
    const right = cliff(0.8, 2.0, 1.2, "#534f48", 5);
    right.position.set(1.3, 0, -0.4);
    const water = S.track(createWaterMaterial({ radius: 1.7, wave: 0.8, rain: 0.2, loop: 6, shallow: "#2f8f96" }));
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), water);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.04, 0.55);
    S.scene.add(back, lip, left, right, pool);
    for (let i = 0; i < 22; i++) {
      const a = -0.3 + (i / 21) * (Math.PI + 0.6);
      const rock = new THREE.Mesh(rockGeometry(i % 5 + 1, 1), S.mat.matte("#5c5850"));
      const s = 0.12 + hash1(i, 6) * 0.16;
      rock.scale.setScalar(s);
      rock.position.set(Math.cos(a) * 1.72, s * 0.3, 0.55 + Math.sin(a) * 1.5);
      rock.castShadow = true;
      S.scene.add(rock);
    }
    // 滝つぼの水煙と飛沫
    const mist = createSprites(46, "puff");
    const spray = createSprites(90, "glow");
    for (const x of [mist, spray]) {
      S.track(x);
      S.scene.add(x);
    }
    const white = new THREE.Color("#cfe4ea");
    const at = new THREE.Vector3();

    const mat = studio.bind(S.track(createWaterfallSheetMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createWaterfallSheetMesh(mat));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.0, 4.8);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        water.uniforms.uTime.value = t;
        for (let i = 0; i < 46; i++) {
          const age = mod(t / 6 * 4 + hash1(i, 3), 1);
          at.set((hash1(i, 5) - 0.5) * 1.5 * (1 + age * 0.6), 0.16 + age * 0.55 * hash1(i, 7), -0.05 + (hash1(i, 9) - 0.3) * 0.5 + age * 0.45);
          mist.put(i, at, 0.14 + 0.3 * age, white, 0.34 * Math.sin(Math.PI * age), hash1(i, 11) * 6 + age);
        }
        for (let i = 0; i < 90; i++) {
          const age = mod(t / 6 * 9 + hash1(i, 13), 1);
          const vx = (hash1(i, 15) - 0.5) * 1.1, vz = 0.2 + hash1(i, 17) * 0.7;
          at.set((hash1(i, 19) - 0.5) * 1.2 + vx * age, 0.08 + (0.35 + hash1(i, 21) * 0.5) * 4 * age * (1 - age), -0.1 + vz * age);
          spray.put(i, at, 0.012 + 0.016 * hash1(i, 23), white, 0.9 * (1 - age));
        }
        mist.done();
        spray.done();
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "筋が下へ流れる幕" : "止まった半透明の幕",
          lines: [
            `流れ倍率 ${fmt.num(u.uFlow!.value)} · 筋の強さ ${fmt.num(u.uStreak!.value)} · 90 列`,
            on ? `筋が ${fmt.num((5 / 6) * u.uFlow!.value)} 周/s で下へ流れる` : "筋が止まった幕",
          ],
        };
      },
      uniforms: [
        { key: "uFlow", label: "流れの速さの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uFlow!.value = v) },
        { key: "uStreak", label: "筋のコントラスト", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uStreak!.value = v) },
      ],
    };
  },
};
export default demo;
