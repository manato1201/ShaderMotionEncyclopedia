/* 水中の光。背景の板に光の柱と底の網目を描き、手前に砂地・岩・海藻・泡・魚を置く。
   比較の off は「光の柱のない濁った青」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, hash1 } from "../../kit/math";
import { UNDERWATER_LOOP, createUnderwaterLightMaterial } from "./three";
import type { Demo } from "../../demos/types";

const BUBBLES = 24;

const demo: Demo = {
  id: "underwater-light",
  still: 2.0,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -20, keyElevation: 70, keyIntensity: 1.6,
      rim: 0.4, env: 0.1, fogNear: 8, fogFar: 20,
      focus: new THREE.Vector3(0, 1.4, -1),
    });

    const backMat = studio.bind(createUnderwaterLightMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.6), backMat);
    plate.position.set(0, 2.2, -3.0);
    S.scene.add(plate);

    // 砂地(底の網目が落ちる面の手前側)
    const sand = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 5),
      S.mat.matte("#7d7460"),
    );
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0, -0.6);
    sand.receiveShadow = true;
    S.scene.add(sand);

    // 岩: 潰した球を重ねる
    const rockMat = S.mat.matte("#3d4a4c");
    for (const [x, y, z, sx, sy] of [
      [-2.6, 0.05, -1.6, 1.1, 0.45], [-1.9, 0.02, -1.2, 0.7, 0.3],
      [2.4, 0.04, -1.5, 0.95, 0.4], [3.1, 0.0, -1.0, 0.6, 0.26],
      [0.4, -0.02, -2.0, 0.8, 0.3],
    ] as const) {
      const rock = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), rockMat);
      rock.scale.set(sx, sy, 0.7);
      rock.position.set(x, y, z);
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }

    // 海藻: 細いカプセルを束ね、根元を軸に揺らす
    const weedMat = S.mat.plastic("#2e7d5b");
    const weeds: THREE.Group[] = [];
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      const h = 0.9 + hash1(i, 7) * 0.9;
      const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, h, 6, 12), weedMat);
      blade.position.y = h / 2;
      blade.scale.z = 0.35;
      blade.castShadow = true;
      g.add(blade);
      g.position.set(-3.2 + i * 0.8 + (hash1(i, 3) - 0.5) * 0.3, 0, -1.9 + hash1(i, 5) * 0.7);
      S.scene.add(g);
      weeds.push(g);
    }

    // 泡: 底から水面へ上がり続ける(上昇回数は整数でループ一致)
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: "#cfeef2", roughness: 0.05, transparent: true, opacity: 0.45,
    });
    const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), bubbleMat, BUBBLES);
    S.track(bubbles); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    S.scene.add(bubbles);
    const dummy = new THREE.Object3D();

    // 魚: 潰した球+尾の円錐。左右へ往復し、向きは速度の符号で滑らかに返す
    const fishMat = S.mat.plastic("#e8a13c");
    const fishes: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), fishMat);
      body.scale.set(1.7, 0.75, 0.4);
      body.castShadow = true;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 12), fishMat);
      tail.rotation.z = Math.PI / 2;
      tail.scale.z = 0.25;
      tail.position.x = -0.34;
      g.add(body, tail);
      S.scene.add(g);
      fishes.push(g);
    }

    S.camera.fov = 36;
    S.camera.position.set(0, 1.9, 4.8);
    S.target.set(0, 1.7, -1.2);
    const basePos = S.camera.position.clone();
    const u = backMat.uniforms as Record<string, THREE.IUniform<number>>;

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const ph = fract(t / UNDERWATER_LOOP);
        const a = ph * TAU;
        weeds.forEach((g, i) => {
          g.rotation.z = Math.sin(a * 2 + i * 1.3) * 0.09;
          g.rotation.x = Math.sin(a + i) * 0.04;
        });
        for (let i = 0; i < BUBBLES; i++) {
          const rise = fract(hash1(i, 11) + ph * 2); // 1 ループで 2 回上昇
          dummy.position.set(
            -2.8 + hash1(i, 13) * 5.6 + Math.sin(a * 4 + i * 2.1) * 0.05,
            0.15 + rise * 3.4,
            -2.2 + hash1(i, 17) * 1.6,
          );
          const s = 0.02 + hash1(i, 19) * 0.035;
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          bubbles.setMatrixAt(i, dummy.matrix);
        }
        bubbles.instanceMatrix.needsUpdate = true;
        fishes.forEach((g, i) => {
          const fa = a + i * 2.1;
          g.position.set(Math.sin(fa) * 2.5, 1.5 + i * 0.55 + Math.sin(fa * 2) * 0.12, -1.7 - i * 0.25);
          g.rotation.y = ((1 - Math.tanh(Math.cos(fa) * 4)) / 2) * Math.PI; // 進行方向へ頭を向ける
          g.rotation.z = Math.sin(a * 8 + i * 2) * 0.08; // 尾びれのうねりの代わりの全身の揺れ
        });
        S.camera.position.set(basePos.x + Math.sin(a) * 0.15, basePos.y + Math.sin(a * 2) * 0.04, basePos.z);
      },
      hud(t, on) {
        return {
          tag: on ? "斜めに差す光の柱と底の光の網目" : "光の柱のない濁った青",
          lines: [
            `t ${fmt.sec(fract(t / UNDERWATER_LOOP) * UNDERWATER_LOOP)} / ${UNDERWATER_LOOP}s`,
            on
              ? `rayIntensity ${fmt.num(u.uRayIntensity!.value, 2)} · caustic ${fmt.num(u.uCaustic!.value, 2)} · bubbles ${BUBBLES}`
              : "rays off · caustics off",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uRayIntensity", label: "光の柱の明るさ", min: 0, max: 2.5, step: 0.05, value: 1.1, digits: 2, apply: (v) => (u.uRayIntensity!.value = v) },
        { key: "uCaustic", label: "底の網目の明るさ", min: 0, max: 2, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uCaustic!.value = v) },
      ],
    };
  },
};
export default demo;
