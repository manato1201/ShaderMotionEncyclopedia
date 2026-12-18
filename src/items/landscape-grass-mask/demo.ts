/* 草原の草マスク。うねる草原に 8,800 枚の葉をインスタンス描画し、マスクで密度と色を決める。
   比較の off は「道も乾地も一様に草」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, bladeGeometry, cloudTexture, createGroundMaterial, createLandscapeGrassMaskMaterial,
  fbm2, pineGeometries, skyDome, terrainGeometry,
} from "./three";
import type { Demo } from "../../demos/types";

const COLS = 110, ROWS = 80;

function height(x: number, z: number): number {
  const fall = Math.max(0, 1 - Math.max(Math.abs(x) / 5.8, Math.abs(z) / 4.2) ** 3);
  return (fbm2(x * 0.34 + 7, z * 0.34 + 3, 4) * 1.35) * fall;
}
function slopeAt(x: number, z: number): number {
  const e = 0.09;
  const dx = (height(x + e, z) - height(x - e, z)) / (2 * e);
  const dz = (height(x, z + e) - height(x, z - e)) / (2 * e);
  return 1 - 1 / Math.sqrt(1 + dx * dx + dz * dz);
}
/** 草マスク: 湿り気 × 緩斜面 × 道でない(地面シェーダーと同じ式) */
function grassMask(x: number, z: number): number {
  const moist = fbm2(x * 0.40 + 19, z * 0.40 + 19, 4);
  const pd = Math.abs(z - (x * 0.42 - 0.4));
  const pathFree = Math.min(1, Math.max(0, (pd - 0.42) / 0.35));
  const flat = 1 - Math.min(1, Math.max(0, (slopeAt(x, z) - 0.18) / 0.25));
  return moist * 1.25 * pathFree * flat;
}

const demo: Demo = {
  id: "landscape-grass-mask",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -42, keyElevation: 46, env: 0.25, fogNear: 13, fogFar: 34, focus: new THREE.Vector3(0, 0.4, 0) });
    S.scene.add(S.track(skyDome("#5d9ccb", "#e6f0e2")));
    S.scene.fog = new THREE.Fog("#d8e8da", 13, 34);
    // 地面(同じマスクで色付け)
    const groundMat = studio.bind(S.track(createGroundMaterial()));
    const gu = groundMat.uniforms as Record<string, THREE.IUniform<number>>;
    const terrain = new THREE.Mesh(S.track(terrainGeometry(11.6, 8.4, 160, 116, height)), groundMat);
    terrain.castShadow = terrain.receiveShadow = true;
    S.scene.add(terrain);
    studio.contactShadow(5.9, 0.4);
    // 葉のインスタンス(格子+ジッター、マスクは属性で渡す)
    const mat = studio.bind(S.track(createLandscapeGrassMaskMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const geo = S.track(bladeGeometry());
    const count = COLS * ROWS;
    const masks = new Float32Array(count);
    const rands = new Float32Array(count);
    const blades = new THREE.InstancedMesh(geo, mat, count);
    S.track(blades);
    const rand = rng(6606);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let idx = 0;
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++, idx++) {
        const x = -5.5 + (i / (COLS - 1)) * 11 + (rand() - 0.5) * 0.09;
        const z = -4.0 + (j / (ROWS - 1)) * 8 + (rand() - 0.5) * 0.09;
        const hgt = 0.34 + rand() * 0.30;
        e.set((rand() - 0.5) * 0.22, rand() * Math.PI, (rand() - 0.5) * 0.22);
        q.setFromEuler(e);
        m4.compose(new THREE.Vector3(x, height(x, z) - 0.01, z), q, new THREE.Vector3(1, hgt, 1));
        blades.setMatrixAt(idx, m4);
        masks[idx] = grassMask(x, z);
        rands[idx] = rand();
      }
    }
    geo.setAttribute("aMask", new THREE.InstancedBufferAttribute(masks, 1));
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
    blades.frustumCulled = false;
    S.scene.add(blades);
    // 花は湿地にだけ
    const flowerGeo = new THREE.SphereGeometry(0.04, 8, 6);
    flowerGeo.translate(0, 0.2, 0);
    const flowers = new THREE.InstancedMesh(flowerGeo, S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 })), 160);
    S.track(flowers);
    const col = new THREE.Color();
    let placed = 0, guard = 0;
    while (placed < 160 && guard++ < 6000) {
      const x = (rand() - 0.5) * 10.6, z = (rand() - 0.5) * 7.6;
      if (grassMask(x, z) < 0.62) continue;
      e.set(0, rand() * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, height(x, z), z), q, new THREE.Vector3(1, 1, 1));
      flowers.setMatrixAt(placed, m4);
      flowers.setColorAt(placed, col.setHSL([0.13, 0.93, 0.75][placed % 3]!, 0.8, 0.62));
      placed++;
    }
    flowers.count = placed;
    S.scene.add(flowers);
    // 松と雲
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), 6);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#2c5527", roughness: 0.92, flatShading: true })),
      6,
    );
    S.track(crowns);
    [[-4.7, -3.1], [4.8, -2.8], [3.9, 3.1], [-4.9, 2.7], [0.6, -3.6], [-2.4, -3.4]].forEach(([x, z], i) => {
      const s = 0.9 + hash1(i, 95) * 0.45;
      e.set(0, hash1(i, 96) * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x!, height(x!, z!) - 0.03, z!), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(i, m4);
      crowns.setMatrixAt(i, m4);
    });
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    const cloudTex = S.track(cloudTexture(37));
    const clouds: THREE.Sprite[] = [];
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
      const w = 4 + hash1(i, 97) * 3.4;
      sp.scale.set(w, w * 0.4, 1);
      sp.position.set(-9 + i * 4.4, 4.6 + hash1(i, 98) * 1.4, -9 - hash1(i, 99) * 2.5);
      clouds.push(sp);
      S.scene.add(sp);
    }
    S.camera.fov = 37;
    S.camera.position.set(4.6, 3.4, 7.6);
    S.target.set(-0.3, 0.35, -0.4);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        gu.uOn!.value = on ? 1 : 0;
        flowers.visible = on;
        for (let i = 0; i < clouds.length; i++) {
          clouds[i]!.position.x = mod(-11 + i * 4.6 + t * 0.3 + 11, 22) - 11;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "湿った窪地にだけ濃く生える" : "道も乾地も一様に草",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 葉 ${count.toLocaleString()} 枚`,
            on ? `mask しきい値 ${fmt.num(u.uMaskThr!.value)} · wind ${fmt.num(u.uWind!.value)}` : "マスク無視",
          ],
        };
      },
      select: [terrain],
      uniforms: [
        { key: "uMaskThr", label: "草マスクのしきい値", min: 0.15, max: 0.9, step: 0.01, value: 0.5, digits: 2, apply: (v) => (u.uMaskThr!.value = v) },
        { key: "uWind", label: "風の揺れの強さ", min: 0, max: 1.6, step: 0.05, value: 0.6, digits: 2, apply: (v) => (u.uWind!.value = v) },
      ],
    };
  },
};
export default demo;
