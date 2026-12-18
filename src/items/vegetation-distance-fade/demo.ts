/* 植生の距離フェード。森の小道をカメラが進み、草株と茂みが距離で現れる。
   比較の off は「境目で突然現れるポップイン」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createVegetationDistanceFadeMaterial, fbm2, pineGeometries, skyDome, terrainGeometry, tuftGeometry,
} from "./three";
import type { Demo } from "../../demos/types";
import { bushGeometry } from "../../kit/nature";

function height(x: number, z: number): number {
  return fbm2(x * 0.3 + 5, z * 0.3 + 11, 4) * 0.9 - 0.25;
}
/** 遠景の木の絵(ビルボード用) */
function pineBillboardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#4c3826";
  g.fillRect(60, 205, 8, 51);
  for (let layer = 0; layer < 4; layer++) {
    const y0 = 30 + layer * 46, w = 34 + layer * 11;
    g.fillStyle = ["#2c5527", "#2f5c2a", "#35652f", "#3a6e34"][layer]!;
    g.beginPath();
    g.moveTo(64, y0);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      g.lineTo(64 - w * t + (hash1(i, layer) - 0.5) * 7, y0 + 62 * t);
    }
    for (let i = 10; i >= 0; i--) {
      const t = i / 10;
      g.lineTo(64 + w * t + (hash1(i, layer + 9) - 0.5) * 7, y0 + 62 * t);
    }
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const demo: Demo = {
  id: "vegetation-distance-fade",
  still: 2.2,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -40, keyElevation: 46, env: 0.25, fogNear: 10, fogFar: 30, focus: new THREE.Vector3(0, 0.4, -2) });
    S.scene.add(S.track(skyDome("#5d9ccb", "#e0ecdf")));
    S.scene.fog = new THREE.Fog("#cfe0d2", 10, 30);
    // 地面(頂点カラーでまだら+小道)
    const terrainGeo = S.track(terrainGeometry(15, 17, 120, 136, height));
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cA = new THREE.Color("#3f7034"), cB = new THREE.Color("#74984a"), cPath = new THREE.Color("#8a7350"), cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      cTmp.copy(cA).lerp(cB, fbm2(x * 0.5 + 4, z * 0.5, 3));
      const pd = Math.abs(x - Math.sin(z * 0.35) * 0.7);
      cTmp.lerp(cPath, Math.max(0, 1 - Math.max(0, pd - 0.55) / 0.4));
      colors.set([cTmp.r, cTmp.g, cTmp.b], i * 3);
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const terrain = new THREE.Mesh(terrainGeo, S.track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 })));
    terrain.position.z = -2.5;
    terrain.receiveShadow = true;
    S.scene.add(terrain);
    // 草株と茂み(フェードする主役)
    const mat = studio.bind(S.track(createVegetationDistanceFadeMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const rand = rng(7707);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const scatter = (geo: THREE.BufferGeometry, count: number, tint: number, scale: [number, number], yBase: number) => {
      const inst = new THREE.InstancedMesh(S.track(geo), mat, count);
      S.track(inst);
      const rands = new Float32Array(count);
      const tints = new Float32Array(count);
      let placed = 0, guard = 0;
      while (placed < count && guard++ < count * 40) {
        const x = (rand() - 0.5) * 12.6;
        const z = 3.4 - rand() * 13.5;
        if (Math.abs(x - Math.sin(z * 0.35) * 0.7) < 0.85) continue; // 小道は空ける
        const s = scale[0] + rand() * (scale[1] - scale[0]);
        e.set(0, rand() * Math.PI * 2, 0);
        q.setFromEuler(e);
        m4.compose(new THREE.Vector3(x, height(x, z + 2.5) + yBase * s, z), q, new THREE.Vector3(s, s, s));
        inst.setMatrixAt(placed, m4);
        rands[placed] = rand();
        tints[placed] = tint;
        placed++;
      }
      inst.count = placed;
      geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
      geo.setAttribute("aTint", new THREE.InstancedBufferAttribute(tints, 1));
      inst.frustumCulled = false;
      inst.receiveShadow = true;
      S.scene.add(inst);
      return inst;
    };
    scatter(tuftGeometry(), 900, 0, [0.9, 1.7], 0);
    scatter(bushGeometry(23, 90), 220, 1, [0.28, 0.62], 0.32);
    // 近〜中景の松(常に見える骨格)
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), 16);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#2c5527", roughness: 0.92, flatShading: true })),
      16,
    );
    S.track(crowns);
    let placed = 0, guard = 0;
    while (placed < 16 && guard++ < 2000) {
      const x = (rand() - 0.5) * 12.4, z = 2.6 - rand() * 11.5;
      if (Math.abs(x - Math.sin(z * 0.35) * 0.7) < 1.5) continue;
      const s = 1.15 + rand() * 0.9;
      e.set(0, rand() * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, height(x, z + 2.5) - 0.05, z), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(placed, m4);
      crowns.setMatrixAt(placed, m4);
      placed++;
    }
    trunks.count = crowns.count = placed;
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    // 遠景ビルボードの木
    const bbTex = S.track(pineBillboardTexture());
    const bbMat = S.track(new THREE.MeshStandardMaterial({ map: bbTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95 }));
    for (let i = 0; i < 22; i++) {
      const x = -8.5 + i * 0.82 + (hash1(i, 101) - 0.5) * 0.5;
      const z = -10.6 - hash1(i, 102) * 2.2;
      const h = 3.1 + hash1(i, 103) * 1.7;
      const bb = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.5, h), bbMat);
      bb.position.set(x, height(x, z + 2.5) + h / 2 - 0.2, z);
      S.scene.add(bb);
    }
    S.camera.fov = 40;
    let camDist = 0;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const k = 0.5 - 0.5 * Math.cos((t / LOOP) * Math.PI * 2);
        S.camera.position.set(Math.sin(k * 2.2) * 0.35, 2.35 + k * 0.25, 7.8 - k * 2.9);
        S.target.set(0, 0.75, -3.2);
        camDist = S.camera.position.z;
      },
      hud(t, on) {
        return {
          tag: on ? "縮小+ディザでなだらかに現れる" : "境目で突然現れる(ポップイン)",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · カメラ z ${fmt.num(camDist, 1)}m`,
            `フェード中心 ${fmt.num(u.uFadeDist!.value, 1)}m · 帯 ${fmt.num(u.uFadeBand!.value, 1)}m`,
          ],
        };
      },
      select: [terrain],
      uniforms: [
        { key: "uFadeDist", label: "フェードの中心距離", min: 3.5, max: 10, step: 0.1, value: 6.5, unit: "m", digits: 1, apply: (v) => (u.uFadeDist!.value = v) },
        { key: "uFadeBand", label: "フェード帯の幅", min: 0.4, max: 5, step: 0.1, value: 2.5, unit: "m", digits: 1, apply: (v) => (u.uFadeBand!.value = v) },
      ],
    };
  },
};
export default demo;
