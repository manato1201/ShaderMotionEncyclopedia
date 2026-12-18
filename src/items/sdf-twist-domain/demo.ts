/* ねじれた塔。高層ビルの各階が高さとともに回り、全体が螺旋になる。
   比較の off は「まっすぐな塔」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, smoothstep } from "../../kit/math";
import { FLOORS, MAX_TWIST_DEG, TWIST_LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "sdf-twist-domain",
  still: 2.8,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -42, keyElevation: 48, keyIntensity: 2.3, env: 0.28, fogNear: 10, fogFar: 30, focus: new THREE.Vector3(0, 2, 0) });
    // 街並み(比較のまっすぐなビル)
    const cityMats = [S.mat.matte("#5a6470"), S.mat.matte("#6b7280"), S.mat.matte("#4c5560")];
    const city: [number, number, number, number][] = [
      [-3.4, -2.4, 1.3, 2.6], [-2.2, -3.0, 1.0, 3.6], [2.5, -2.8, 1.2, 3.1],
      [3.7, -2.2, 1.0, 2.2], [-3.9, -0.6, 0.9, 1.7], [4.1, -0.4, 0.9, 1.9],
    ];
    city.forEach(([x, z, w, h], i) => {
      const b = S.props.block(w, h, w, cityMats[i % 3]);
      b.position.set(x, 0, z);
      S.scene.add(b);
    });
    const plaza = S.props.block(4.6, 0.14, 4.6, S.mat.matte("stone"));
    plaza.position.set(0, -0.14, 0);
    plaza.receiveShadow = true;
    S.scene.add(plaza);

    // 塔: 各階のスラブ+窓。階ごとに回転角が増える
    const tower = new THREE.Group();
    const slabMats = [S.mat.ceramic("#d8d2c4"), S.mat.ceramic("#c9c2b2")];
    const windowMat = S.mat.glow("#9fd4e8", 0.85);
    const floors: THREE.Group[] = [];
    const floorH = 0.185;
    for (let i = 0; i < FLOORS; i++) {
      const floor = new THREE.Group();
      const taper = 1 - (i / FLOORS) * 0.22;
      const slab = S.props.block(1.35 * taper, floorH * 0.92, 1.35 * taper, slabMats[i % 2]);
      floor.add(slab);
      // 窓の帯(4 面)
      for (let side = 0; side < 4; side++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * taper, floorH * 0.5), windowMat);
        const a = side * Math.PI / 2;
        win.position.set(Math.sin(a) * 0.68 * taper, floorH * 0.46, Math.cos(a) * 0.68 * taper);
        win.rotation.y = a;
        floor.add(win);
      }
      floor.position.y = i * floorH;
      floors.push(floor);
      tower.add(floor);
    }
    // 屋上の冠
    const crown = S.props.block(0.7, 0.34, 0.7, S.mat.plastic("teal"));
    crown.position.y = FLOORS * floorH;
    tower.add(crown);
    S.scene.add(tower);
    // 街路樹
    for (const [x, z] of [[-1.9, 1.6], [1.9, 1.6], [-1.9, -1.7], [1.9, -1.7]] as const) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.7, 10), S.mat.matte("#4a3826"));
      trunk.position.set(x, 0.35, z);
      const crownBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), S.mat.matte("#2e5d43"));
      crownBall.position.set(x, 1.05, z);
      crownBall.castShadow = true;
      S.scene.add(trunk, crownBall);
    }

    S.camera.fov = 40;
    S.camera.position.set(3.9, 3.3, 8.4);
    S.target.set(0, 2.3, 0);

    let twistDeg = 0;
    return {
      update(t, on) {
        const u = phase(t, TWIST_LOOP);
        // ねじれが育って戻る。off は常にまっすぐ
        const amount = on ? smoothstep(0.05, 0.45, u) * (1 - smoothstep(0.72, 0.97, u)) : 0;
        twistDeg = MAX_TWIST_DEG * amount;
        floors.forEach((floor, i) => {
          floor.rotation.y = (i / (FLOORS - 1)) * twistDeg * Math.PI / 180;
        });
        crown.rotation.y = twistDeg * Math.PI / 180;
        tower.rotation.y = Math.sin(u * Math.PI * 2) * 0.16;
      },
      hud(t, on) {
        return {
          tag: on ? "階ごとに回って螺旋になる" : "まっすぐな塔",
          lines: [
            `t ${fmt.sec(phase(t, TWIST_LOOP) * TWIST_LOOP)} / ${TWIST_LOOP}s`,
            `twist ${fmt.deg(twistDeg)} / ${FLOORS} floors`,
          ],
        };
      },
      select: [tower],
    };
  },
};
export default demo;
