/* 地形タイルの繰り返し崩し。草原の地面に同じタイル模様が並ぶ。
   比較の off は「素のタイリングで格子が読める」、on は回転+マクロ変調+重ね貼り。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createTerrainTileBreakupMaterial, fbm2, rockGeometry, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";
import { bushGeometry } from "../../kit/nature";
import { flowerGeometry } from "../../kit/nature";

const FLOWERS = 130;

const demo: Demo = {
  id: "terrain-tile-breakup",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -40, keyElevation: 50, env: 0.25, fogNear: 12, fogFar: 32, focus: new THREE.Vector3(0, 0, -0.5) });
    S.scene.add(S.track(skyDome("#74aed6", "#e6f0e8")));
    S.scene.fog = new THREE.Fog("#d8e8dc", 12, 32);
    // 地面(主役)
    const mat = studio.bind(S.track(createTerrainTileBreakupMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const groundGeo = new THREE.PlaneGeometry(13, 9.5);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, mat);
    ground.position.set(0, 0, -0.6);
    ground.receiveShadow = true;
    S.scene.add(ground);
    const rand = rng(3303);
    // 木: 幹+崩した葉の塊 3 つ
    const trunkMat = S.mat.matte("#503b28");
    const leafMat = S.track(new THREE.MeshStandardMaterial({ color: "#2c5527", roughness: 0.95, flatShading: true }));
    const trees: THREE.Group[] = [];
    for (const [x, z, s] of [[-4.3, -3.2, 1.25], [4.5, -2.6, 1.05], [2.9, -4.1, 0.85]] as const) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.5, 8), trunkMat);
      trunk.position.y = 0.75;
      trunk.castShadow = true;
      tree.add(trunk);
      for (let i = 0; i < 3; i++) {
        const blob = new THREE.Mesh(S.track(bushGeometry(20 + i * 3)), leafMat);
        const bs = 0.75 - i * 0.16;
        blob.scale.set(bs, bs * 0.82, bs);
        blob.position.set((hash1(i, 71) - 0.5) * 0.5, 1.75 + i * 0.42, (hash1(i, 72) - 0.5) * 0.5);
        blob.castShadow = true;
        tree.add(blob);
      }
      tree.position.set(x, 0, z);
      tree.scale.setScalar(s);
      trees.push(tree);
      S.scene.add(tree);
      studio.contactShadow(1.1 * s, 0.4).position.set(x, 0.01, z);
    }
    // 茂みと岩
    for (let i = 0; i < 9; i++) {
      const x = (rand() - 0.5) * 10.5, z = -3.6 + rand() * 5.4;
      if (Math.abs(x) < 1.6 && z > -1.2) continue;
      const bush = new THREE.Mesh(S.track(bushGeometry(40 + i, 140)), leafMat);
      const s = 0.28 + rand() * 0.3;
      bush.scale.set(s, s * 0.7, s);
      bush.position.set(x, s * 0.42, z);
      bush.castShadow = bush.receiveShadow = true;
      S.scene.add(bush);
    }
    const rocks = new THREE.InstancedMesh(
      S.track(rockGeometry(7)),
      S.track(new THREE.MeshStandardMaterial({ color: "#7a746a", roughness: 0.95, flatShading: true })),
      12,
    );
    S.track(rocks);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 12; i++) {
      const s = 0.09 + rand() * 0.22;
      e.set(rand() * 3, rand() * 3, rand() * 3);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3((rand() - 0.5) * 10.8, s * 0.4, -3.8 + rand() * 6.2), q, new THREE.Vector3(s, s * 0.8, s));
      rocks.setMatrixAt(i, m4);
    }
    rocks.castShadow = rocks.receiveShadow = true;
    S.scene.add(rocks);
    // 花: 小さな球+茎をインスタンスで(色は株ごと)
    const flowerGeo = flowerGeometry().scale(0.062, 0.062, 0.062);
    flowerGeo.translate(0, 0.16, 0);
    const flowers = new THREE.InstancedMesh(
      flowerGeo,
      S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 })),
      FLOWERS,
    );
    S.track(flowers);
    const stemGeo = new THREE.CylinderGeometry(0.006, 0.008, 0.16, 5);
    stemGeo.translate(0, 0.08, 0);
    const stems = new THREE.InstancedMesh(stemGeo, S.mat.matte("#2f5c2a"), FLOWERS);
    S.track(stems);
    const col = new THREE.Color();
    let placed = 0, guard = 0;
    while (placed < FLOWERS && guard++ < 3000) {
      const x = (rand() - 0.5) * 11.4, z = -4.2 + rand() * 7.2;
      if (fbm2(x * 0.5 + 3, z * 0.5, 3) < 0.52) continue; // 花の群れはまだらに
      e.set((rand() - 0.5) * 0.3, 0, (rand() - 0.5) * 0.3);
      q.setFromEuler(e);
      const s = 0.8 + rand() * 0.7;
      m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s));
      flowers.setMatrixAt(placed, m4);
      stems.setMatrixAt(placed, m4);
      flowers.setColorAt(placed, col.setHSL([0.13, 0.92, 0.75, 0.0][placed % 4]!, 0.75, 0.62));
      placed++;
    }
    flowers.count = stems.count = placed;
    S.scene.add(flowers, stems);
    // 奥の柵
    const fenceMat = S.mat.matte("#6b5138");
    for (let i = 0; i < 9; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.85, 7), fenceMat);
      post.position.set(-5.2 + i * 1.3, 0.42, -4.35);
      post.castShadow = true;
      S.scene.add(post);
    }
    for (const y of [0.38, 0.68]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 10.6, 6), fenceMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, y, -4.35);
      rail.castShadow = true;
      S.scene.add(rail);
    }
    S.camera.fov = 38;
    S.camera.position.set(0.6, 4.4, 6.6);
    S.target.set(0, 0, -1.1);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        for (let i = 0; i < trees.length; i++) {
          trees[i]!.rotation.z = Math.sin((t / LOOP) * Math.PI * 2 * 2 + i * 1.7) * 0.008;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "回転+マクロ変調で格子が消える" : "同じ模様の格子が読める",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · タイル ${fmt.num(u.uTile!.value)}m`,
            on ? `breakup ${fmt.num(u.uBreakup!.value)} · 重ね貼り 0.37 倍` : "素のタイリング",
          ],
        };
      },
      select: [ground],
      uniforms: [
        { key: "uBreakup", label: "繰り返し崩しの強さ", min: 0, max: 1, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uBreakup!.value = v) },
        { key: "uTile", label: "タイルの一辺", min: 0.5, max: 2.2, step: 0.05, value: 1.1, unit: "m", digits: 2, apply: (v) => (u.uTile!.value = v) },
      ],
    };
  },
};
export default demo;
