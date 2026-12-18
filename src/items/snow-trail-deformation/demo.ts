/* 雪の足跡と轍。ランタンを載せたソリが進み、轍と足跡が雪に刻まれる。
   比較の off は「跡の残らない雪原」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createSnowTrailDeformationMaterial, pineGeometries, rockGeometry,
  skyDome, trailPoint, trailTexture,
} from "./three";
import type { Demo } from "../../demos/types";

const SNOWFALL = 420;

const demo: Demo = {
  id: "snow-trail-deformation",
  still: 3.4,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -52, keyElevation: 34, keyIntensity: 2.0, env: 0.3, fogNear: 12, fogFar: 32, focus: new THREE.Vector3(0, 0.3, 0) });
    S.scene.add(S.track(skyDome("#7d94b8", "#eef0f2")));
    S.scene.fog = new THREE.Fog("#dde4ec", 12, 32);
    // 雪面(主役)
    const trailTex = S.track(trailTexture());
    const mat = studio.bind(S.track(createSnowTrailDeformationMaterial()));
    (mat.uniforms.uTrailTex as THREE.IUniform<THREE.Texture>).value = trailTex;
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const snowGeo = new THREE.PlaneGeometry(11.4, 8.0, 220, 154);
    snowGeo.rotateX(-Math.PI / 2);
    const snow = new THREE.Mesh(snowGeo, mat);
    snow.receiveShadow = true;
    S.scene.add(snow);
    // 雪をかぶった松
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), 14);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, flatShading: true })),
      14,
    );
    S.track(crowns);
    const rand = rng(18180);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const col = new THREE.Color();
    let placed = 0, guard = 0;
    while (placed < 14 && guard++ < 3000) {
      const x = (rand() - 0.5) * 10.6, z = (rand() - 0.5) * 7.0;
      const p = trailPoint((x + 5.2) / 10.4);
      if (Math.abs(z - p.z) < 1.15) continue;
      const s = 0.85 + rand() * 0.75;
      e.set(0, rand() * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, -0.04, z), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(placed, m4);
      crowns.setMatrixAt(placed, m4);
      crowns.setColorAt(placed, col.setHSL(0.37, 0.34, 0.04 + rand() * 0.05));
      placed++;
    }
    trunks.count = crowns.count = placed;
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    // 雪の岩と柵
    for (let i = 0; i < 5; i++) {
      const rock = new THREE.Mesh(S.track(rockGeometry(110 + i, 2)), S.track(new THREE.MeshStandardMaterial({ color: "#8a94a2", roughness: 0.9, flatShading: true })));
      const s = 0.22 + hash1(i, 201) * 0.3;
      rock.scale.set(s, s * 0.7, s);
      rock.position.set(-4.4 + i * 2.2, s * 0.3, -3.1 + (i % 2) * 0.5);
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    const fenceMat = S.mat.matte("#6b5138");
    for (let i = 0; i < 8; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 7), fenceMat);
      post.position.set(-4.9 + i * 1.4, 0.4, 3.3);
      post.castShadow = true;
      S.scene.add(post);
    }
    for (const y of [0.36, 0.64]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 10.2, 6), fenceMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, y, 3.3);
      rail.castShadow = true;
      S.scene.add(rail);
    }
    // ソリ(滑走部・板・ランタン・荷物)
    const sled = new THREE.Group();
    const woodMat = S.mat.matte("#7a5636");
    const darkWood = S.mat.matte("#503b28");
    for (const s of [-1, 1]) {
      const runnerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, 0.03, s * 0.24),
        new THREE.Vector3(0.1, 0.03, s * 0.24),
        new THREE.Vector3(0.55, 0.06, s * 0.24),
        new THREE.Vector3(0.78, 0.24, s * 0.24),
      ]);
      const runner = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 20, 0.028, 8), S.mat.metal("#8a8f96"));
      runner.castShadow = true;
      sled.add(runner);
      for (const x of [-0.42, 0.05, 0.45]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.20, 6), darkWood);
        leg.position.set(x, 0.15, s * 0.24);
        sled.add(leg);
      }
    }
    for (let i = 0; i < 5; i++) {
      const slat = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.045, 0.11, 2, 0.02), woodMat);
      slat.position.set(0, 0.27, -0.26 + i * 0.13);
      slat.castShadow = true;
      sled.add(slat);
    }
    const crate = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.42, 0.52, 2, 0.03), S.mat.matte("#8a6b48"));
    crate.position.set(-0.22, 0.51, 0);
    crate.castShadow = true;
    const gift = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.30, 0.36, 2, 0.03), S.mat.plastic("#b83a4a"));
    gift.position.set(0.32, 0.45, -0.05);
    gift.rotation.y = 0.3;
    gift.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.07), S.mat.plastic("#e8c85a"));
    ribbon.position.copy(gift.position);
    ribbon.rotation.y = 0.3;
    sled.add(crate, gift, ribbon);
    const lantern = new THREE.Group();
    const lFrame = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.24, 0.17, 2, 0.02), S.mat.metal("graphite"));
    const lGlow = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), S.mat.glow("#ffd9a0", 3.0));
    const lTop = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.11, 4), S.mat.metal("graphite"));
    lTop.position.y = 0.17;
    lTop.rotation.y = Math.PI / 4;
    lantern.add(lFrame, lGlow, lTop);
    lantern.position.set(0.62, 0.48, 0.28);
    sled.add(lantern);
    const sledLight = new THREE.PointLight("#ffc98a", 4.5, 5, 1.9);
    sledLight.position.set(0.62, 0.55, 0.28);
    sled.add(sledLight);
    S.scene.add(sled);
    // 降る雪
    const fallPos = new Float32Array(SNOWFALL * 3);
    const fallGeo = new THREE.BufferGeometry();
    fallGeo.setAttribute("position", new THREE.BufferAttribute(fallPos, 3));
    const snowfall = new THREE.Points(fallGeo, new THREE.PointsMaterial({
      color: "#ffffff", size: 0.04, transparent: true, opacity: 0.9, depthWrite: false,
    }));
    snowfall.frustumCulled = false;
    S.scene.add(snowfall);
    S.camera.fov = 38;
    S.camera.position.set(3.7, 2.9, 6.3);
    S.target.set(-0.2, 0.25, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const progress = mod(t / LOOP, 1);
        (mat.uniforms.uProgress as THREE.IUniform<number>).value = progress;
        const p = trailPoint(progress);
        const ahead = trailPoint(Math.min(1, progress + 0.012));
        sled.position.set(p.x, 0.01 + Math.abs(Math.sin(t * 6)) * 0.012, p.z);
        sled.rotation.y = -Math.atan2(ahead.z - p.z, ahead.x - p.x);
        sled.rotation.z = Math.sin(t * 5.2) * 0.02;
        lantern.rotation.z = Math.sin(t * 4.4) * 0.14;
        for (let i = 0; i < SNOWFALL; i++) {
          const y = 4.2 - mod(hash1(i, 211) * 4.2 + t * (0.32 + hash1(i, 212) * 0.25), 4.2);
          fallPos.set([
            -5.8 + hash1(i, 213) * 11.6 + Math.sin(t * 0.9 + i) * 0.18,
            y,
            -4.2 + hash1(i, 214) * 8.4,
          ], i * 3);
        }
        fallGeo.attributes.position!.needsUpdate = true;
      },
      hud(t, on) {
        return {
          tag: on ? "足跡と轍が刻まれる" : "跡の残らない雪原",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 進度 ${fmt.pct(mod(t / LOOP, 1))}`,
            on ? `深さ ${fmt.num(u.uDepth!.value)}m · sparkle ${fmt.num(u.uSparkle!.value)}` : "変形なし",
          ],
        };
      },
      select: [sled],
      uniforms: [
        { key: "uDepth", label: "跡の深さ", min: 0.02, max: 0.22, step: 0.01, value: 0.09, unit: "m", digits: 2, apply: (v) => (u.uDepth!.value = v) },
        { key: "uSparkle", label: "雪のきらめき", min: 0, max: 2.2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uSparkle!.value = v) },
      ],
    };
  },
};
export default demo;
