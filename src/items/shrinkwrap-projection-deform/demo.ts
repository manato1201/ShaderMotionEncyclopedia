/* 凹凸に吸着するシート。チェック柄の布が丘の地形へ張り付き、
   斜面の形をそのまま写し取る。off は平らなシートが丘に食い込んで浮く。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, rng, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const W = 6.4;
const D = 4.2;

/** 丘の地形の高さ */
function terrainH(x: number, z: number): number {
  return 0.72 * Math.exp(-((x + 1.55) ** 2 + (z + 0.5) ** 2) / 1.7)
    + 0.95 * Math.exp(-((x - 1.35) ** 2 + (z - 0.35) ** 2) / 1.25)
    + 0.42 * Math.exp(-((x - 0.1) ** 2 + (z + 1.45) ** 2) / 0.9)
    + 0.1 * Math.sin(x * 1.7) * Math.cos(z * 1.9);
}

function checkerTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const cell = 32;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? "#e8e2d4" : "#c9553e";
      g.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "shrinkwrap-projection-deform",
  still: 2.6,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -42, keyElevation: 46, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 0.8, 0),
    });
    // 地形(丘・谷・川筋の色)
    const terrainGeo = new THREE.PlaneGeometry(W + 1.6, D + 1.4, 96, 64);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const tColors = new Float32Array(tPos.count * 3);
    const grass = new THREE.Color("#5d8a4a");
    const dry = new THREE.Color("#a8a05e");
    const rockCol = new THREE.Color("#7d7a72");
    const tmp = new THREE.Color();
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const h = terrainH(x, z);
      tPos.setY(i, h);
      tmp.copy(grass).lerp(dry, clamp(h * 0.85));
      if (h > 0.82) tmp.lerp(rockCol, clamp((h - 0.82) * 2.6));
      tColors[i * 3] = tmp.r;
      tColors[i * 3 + 1] = tmp.g;
      tColors[i * 3 + 2] = tmp.b;
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(tColors, 3));
    terrainGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(
      terrainGeo,
      S.track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })),
    );
    terrain.receiveShadow = true;
    terrain.castShadow = true;
    S.scene.add(terrain);
    // 木と岩
    const treeRand = rng(53);
    for (let i = 0; i < 14; i++) {
      const x = (treeRand() - 0.5) * (W + 0.8);
      const z = (treeRand() - 0.5) * (D + 0.6);
      if (Math.abs(x) < W / 2 && Math.abs(z) < D / 2 && treeRand() < 0.75) continue;
      const h = terrainH(x, z);
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 8), S.mat.matte("#4a3626"));
      trunk.position.y = 0.17;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 10), S.mat.ceramic("#2e5e3a"));
      crown.position.y = 0.68;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(x, h, z);
      tree.scale.setScalar(0.8 + treeRand() * 0.7);
      S.scene.add(tree);
    }

    // シート(チェック柄の布)
    const sheetGeo = new THREE.PlaneGeometry(W, D, 72, 48);
    sheetGeo.rotateX(-Math.PI / 2);
    const sheetMat = S.track(new THREE.MeshStandardMaterial({
      map: S.track(checkerTexture()),
      roughness: 0.75,
      side: THREE.DoubleSide,
    }));
    const sheet = new THREE.Mesh(sheetGeo, sheetMat);
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    S.scene.add(sheet);
    const sPos = sheetGeo.attributes.position as THREE.BufferAttribute;
    // シートの四隅の重り
    const weights: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const weight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), S.mat.metal("#3a3f47"));
      weight.castShadow = true;
      weights.push(weight);
      S.scene.add(weight);
    }

    S.camera.fov = 38;
    S.camera.position.set(0.8, 3.6, 6.3);
    S.target.set(0, 0.75, 0);
    const baseCam = S.camera.position.clone();

    let maxGap = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        // シートが降りて吸着し、また持ち上がる
        const lower = smoothstep(0.08, 0.42, ph) * (1 - smoothstep(0.78, 0.98, ph));
        const lift = lerp(1.55, 0, lower);
        maxGap = 0;
        for (let i = 0; i < sPos.count; i++) {
          const x = sPos.getX(i);
          const z = sPos.getZ(i);
          const ground = terrainH(x, z);
          let y: number;
          if (on) {
            // 地形へ吸着(わずかな浮きと、降りる途中の風の波)
            const wave = Math.sin(x * 2.4 + t * (TAU / LOOP) * 3) * 0.05 * (1 - lower);
            y = ground + 0.045 + lift + wave;
          } else {
            // 平らなまま: 丘に食い込み、谷では浮く
            y = 0.78 + lift * 0.55;
          }
          sPos.setY(i, y);
          if (lower > 0.98) maxGap = Math.max(maxGap, Math.abs(y - ground));
        }
        sPos.needsUpdate = true;
        sheetGeo.computeVertexNormals();
        const corners: [number, number][] = [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]];
        for (let i = 0; i < 4; i++) {
          const [cx, cz] = corners[i]!;
          const ground = terrainH(cx, cz);
          const y = on ? ground + 0.1 + lift : 0.84 + lift * 0.55;
          weights[i]!.position.set(cx, y, cz);
        }
        const a = (t / LOOP) * TAU;
        S.camera.position.set(baseCam.x + Math.sin(a) * 0.55, baseCam.y, baseCam.z);
      },
      hud(t, on) {
        const ph = ((t % LOOP) + LOOP) % LOOP;
        return {
          tag: on ? "地形の凹凸へ吸着するシート" : "平らなシートが丘に食い込む",
          lines: [
            `t ${fmt.sec(ph)} / ${LOOP}s`,
            on
              ? `地面との最大の隙間 ${fmt.num(Math.max(maxGap, 0.045))}`
              : "丘の頂上はシートを突き抜ける",
          ],
        };
      },
      select: [sheet],
    };
  },
};
export default demo;
