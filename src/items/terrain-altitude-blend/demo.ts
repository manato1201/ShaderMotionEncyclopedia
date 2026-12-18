/* 地形の高度ブレンド。湖に浮かぶ山の島: 砂浜・草原・森・岩・雪の帯が高度で決まる。
   比較の off は「頂上まで同じ草色」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, cloudTexture, createTerrainAltitudeBlendMaterial, fbm2, pineGeometries,
  rockGeometry, skyDome, terrainGeometry,
} from "./three";
import type { Demo } from "../../demos/types";

const PINES = 70;
const SNOW = 260;

/** 山の高さ: 円すい状の主峰+稜線ノイズ。湖面(y=0)より下は砂浜として沈める */
function height(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const cone = Math.pow(Math.max(0, 1 - r / 4.6), 1.35) * 3.3;
  const ridge = 1 - Math.abs(fbm2(x * 0.42 + 8, z * 0.42 + 2, 4) * 2 - 1);
  const fall = Math.max(0, 1 - r / 5.0);
  return cone + Math.pow(ridge, 2.0) * 1.05 * fall + Math.sin(Math.atan2(z, x) * 5 + r * 1.8) * 0.14 * fall - 0.12;
}

const demo: Demo = {
  id: "terrain-altitude-blend",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -38, keyElevation: 48, env: 0.3, fogNear: 14, fogFar: 36, focus: new THREE.Vector3(0, 1.0, 0) });
    S.scene.add(S.track(skyDome("#5f9fd0", "#e3eef4")));
    S.scene.fog = new THREE.Fog("#d5e5ee", 14, 36);
    // 湖
    const lake = new THREE.Mesh(
      new THREE.CircleGeometry(9.5, 64).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#336e8f", roughness: 0.14, metalness: 0.05 })),
    );
    lake.position.y = 0.0;
    lake.receiveShadow = true;
    S.scene.add(lake);
    // 波紋の輪(広がって消える)
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.96, 1.0, 64).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: "#cfe8f4", transparent: true, opacity: 0.4, depthWrite: false }),
      );
      ring.position.set([-3.4, 3.8, 1.8][i]!, 0.015, [2.2, 1.4, -3.9][i]!);
      rings.push(ring);
      S.scene.add(ring);
    }
    // 山(主役)
    const mat = studio.bind(S.track(createTerrainAltitudeBlendMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mountain = new THREE.Mesh(S.track(terrainGeometry(10.4, 10.4, 190, 190, height)), mat);
    mountain.castShadow = mountain.receiveShadow = true;
    S.scene.add(mountain);
    // 松: 森の帯(高さ 0.5〜1.6)に置く
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), PINES);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, flatShading: true })),
      PINES,
    );
    S.track(crowns);
    const rand = rng(9202);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const col = new THREE.Color();
    let placed = 0, guard = 0;
    while (placed < PINES && guard++ < 6000) {
      const a = rand() * Math.PI * 2, r = 1.2 + rand() * 3.1;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = height(x, z);
      if (h < 0.45 || h > 1.65) continue;
      const s = 0.4 + rand() * 0.45;
      e.set(0, rand() * Math.PI * 2, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, h - 0.03, z), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(placed, m4);
      crowns.setMatrixAt(placed, m4);
      crowns.setColorAt(placed, col.setHSL(0.31, 0.5, 0.028 + rand() * 0.028));
      placed++;
    }
    trunks.count = crowns.count = placed;
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    // 湖畔の岩
    const rocks = new THREE.InstancedMesh(
      S.track(rockGeometry(9)),
      S.track(new THREE.MeshStandardMaterial({ color: "#6e6a63", roughness: 0.95, flatShading: true })),
      14,
    );
    S.track(rocks);
    for (let i = 0; i < 14; i++) {
      const a = hash1(i, 41) * Math.PI * 2, r = 4.15 + hash1(i, 42) * 0.7;
      const s = 0.14 + hash1(i, 43) * 0.34;
      e.set(hash1(i, 44) * 3, hash1(i, 45) * 3, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(Math.cos(a) * r, s * 0.22, Math.sin(a) * r), q, new THREE.Vector3(s, s * 0.75, s));
      rocks.setMatrixAt(i, m4);
    }
    rocks.castShadow = rocks.receiveShadow = true;
    S.scene.add(rocks);
    // 頂上付近の雪粒
    const snowPos = new Float32Array(SNOW * 3);
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
      color: "#ffffff", size: 0.045, transparent: true, opacity: 0.9, depthWrite: false,
    }));
    snow.frustumCulled = false;
    S.scene.add(snow);
    // 雲の輪
    const cloudTex = S.track(cloudTexture(23));
    const clouds: THREE.Sprite[] = [];
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
      const w = 3.6 + hash1(i, 51) * 2.6;
      sp.scale.set(w, w * 0.4, 1);
      clouds.push(sp);
      S.scene.add(sp);
    }
    S.camera.fov = 36;
    S.camera.position.set(5.6, 4.0, 8.4);
    S.target.set(0, 1.15, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        snow.visible = on;
        if (on) {
          for (let i = 0; i < SNOW; i++) {
            const a = hash1(i, 61) * Math.PI * 2;
            const r = 0.4 + hash1(i, 62) * 2.0;
            const y = 3.9 - mod(hash1(i, 63) * 1.9 + t * 0.32, 1.9);
            snowPos.set([Math.cos(a) * r + Math.sin(t * 1.3 + i) * 0.05, y, Math.sin(a) * r], i * 3);
          }
          snowGeo.attributes.position!.needsUpdate = true;
        }
        for (let i = 0; i < rings.length; i++) {
          const age = mod(t / LOOP * 2 + i / 3, 1);
          const s = 0.35 + age * 1.5;
          rings[i]!.scale.set(s, 1, s);
          (rings[i]!.material as THREE.MeshBasicMaterial).opacity = 0.42 * (1 - age);
        }
        for (let i = 0; i < clouds.length; i++) {
          const a = (i / clouds.length) * Math.PI * 2 + t * 0.045;
          clouds[i]!.position.set(Math.cos(a) * 6.4, 3.1 + hash1(i, 52) * 0.9, Math.sin(a) * 6.4 - 1.5);
        }
      },
      hud(t, on) {
        return {
          tag: on ? "砂・草・森・岩・雪の帯" : "頂上まで同じ草色",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 雪線 ${fmt.num(u.uSnowline!.value)}m`,
            on ? `wobble ${fmt.num(u.uWobble!.value)} · 雪は緩斜面のみ` : "高度の帯なし",
          ],
        };
      },
      select: [mountain],
      uniforms: [
        { key: "uSnowline", label: "雪線の高さ", min: 1.2, max: 3.4, step: 0.05, value: 2.70, unit: "m", digits: 2, apply: (v) => (u.uSnowline!.value = v) },
        { key: "uWobble", label: "帯の境界の揺らぎ", min: 0, max: 1.6, step: 0.05, value: 0.6, digits: 2, apply: (v) => (u.uWobble!.value = v) },
      ],
    };
  },
};
export default demo;
