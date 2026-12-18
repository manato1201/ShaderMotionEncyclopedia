/* 蓄光の残光。明かりで充電した星型シールと蓄光石が、消灯後も
   緑に光りながらゆっくり弱まっていく。off は消灯と同時に真っ暗になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, rng, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const LIGHTS_OUT = 1.25;

function starGeometry(r: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * TAU - Math.PI / 2;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
}

const demo: Demo = {
  id: "phosphorescence-afterglow",
  still: 2.3,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 46, keyIntensity: 2.5,
      rim: 0.8, env: 0.25, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.8, 0),
    });
    const baseKey = studio.key.intensity;
    const basePool = studio.pool.intensity;
    const baseHemi = studio.hemi.intensity;
    const baseRim = studio.rim.intensity;

    // 子供部屋の壁とベッド
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.6), S.mat.matte("#7e93a8"));
    wall.position.set(0, 2.3, -2.0);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const bed = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 1.7), S.mat.matte("#5d4630"));
    frame.position.y = 0.35;
    frame.castShadow = true;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.28, 1.6), S.mat.ceramic("#e8e2d4"));
    mattress.position.y = 0.7;
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.2, 1.66), S.mat.ceramic("#3c6e8f"));
    blanket.position.set(0.5, 0.82, 0);
    blanket.castShadow = true;
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.2, 1.05), S.mat.ceramic("#f4efe2"));
    pillow.position.set(-1.18, 0.9, 0);
    pillow.rotation.z = 0.06;
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 1.7), S.mat.matte("#5d4630"));
    headboard.position.set(-1.72, 0.95, 0);
    bed.add(frame, mattress, blanket, pillow, headboard);
    bed.position.set(-1.35, 0, -0.95);
    S.scene.add(bed);
    // ぬいぐるみ(クマ)
    const bear = new THREE.Group();
    const bearMat = S.mat.ceramic("#a8845e");
    const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 16), bearMat);
    bearBody.scale.set(1, 1.15, 0.9);
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 16), bearMat);
    bearHead.position.y = 0.34;
    bear.add(bearBody, bearHead);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), bearMat);
      ear.position.set(s * 0.12, 0.47, 0);
      bear.add(ear);
    }
    bear.position.set(-2.35, 1.12, -0.75);
    bear.rotation.set(-0.25, 0.4, 0);
    S.scene.add(bear);

    // 蓄光素材(星シール・月・石で共通)
    const glowMat = S.track(new THREE.MeshStandardMaterial({
      color: "#d8e8c8",
      roughness: 0.6,
      emissive: "#7dff9a",
      emissiveIntensity: 0,
    }));
    const stars: THREE.Mesh[] = [];
    const starRand = rng(17);
    for (let i = 0; i < 30; i++) {
      const star = new THREE.Mesh(starGeometry(0.09 + starRand() * 0.11), glowMat);
      star.position.set(-3.6 + starRand() * 7.2, 2.15 + starRand() * 1.95, -1.96);
      star.rotation.z = starRand() * TAU;
      stars.push(star);
      S.scene.add(star);
    }
    // 三日月(円から円を引いた形)
    const moonShape = new THREE.Shape();
    moonShape.absarc(0, 0, 0.42, 0, TAU, false);
    const moonHole = new THREE.Path();
    moonHole.absarc(0.2, 0.1, 0.36, 0, TAU, true);
    moonShape.holes.push(moonHole);
    const moon = new THREE.Mesh(
      new THREE.ExtrudeGeometry(moonShape, { depth: 0.04, bevelEnabled: false, curveSegments: 40 }),
      glowMat,
    );
    moon.position.set(2.55, 3.35, -1.96);
    moon.rotation.z = -0.35;
    S.scene.add(moon);

    // サイドテーブルと蓄光石の瓶、ランプ
    const table = new THREE.Group();
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 28), S.mat.matte("#5d4630"));
    tableTop.position.y = 0.92;
    tableTop.castShadow = true;
    const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.92, 14), S.mat.matte("#4a3626"));
    tableLeg.position.y = 0.46;
    table.add(tableTop, tableLeg);
    table.position.set(1.85, 0, -0.8);
    S.scene.add(table);
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.62, 28, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: "#cfe4ee", transparent: true, opacity: 0.28, roughness: 0.08,
        side: THREE.DoubleSide, depthWrite: false,
      }),
    );
    jar.position.set(1.68, 1.27, -0.72);
    jar.renderOrder = 2;
    S.scene.add(jar);
    const jarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 28), S.mat.metal("#8d939b"));
    jarBase.position.set(1.68, 0.98, -0.72);
    S.scene.add(jarBase);
    const stoneRand = rng(23);
    for (let i = 0; i < 26; i++) {
      const stone = new THREE.Mesh(new THREE.SphereGeometry(0.055 + stoneRand() * 0.04, 12, 9), glowMat);
      const a = stoneRand() * TAU;
      const r = stoneRand() * 0.2;
      stone.position.set(
        1.68 + Math.cos(a) * r,
        1.05 + stoneRand() * 0.42,
        -0.72 + Math.sin(a) * r,
      );
      stone.scale.y = 0.75;
      S.scene.add(stone);
    }
    const lampGroup = new THREE.Group();
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.05, 18), S.mat.metal("#2c3138"));
    lampBase.position.y = 0.025;
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 10), S.mat.metal("#2c3138"));
    lampStem.position.y = 0.32;
    const shadeMat = S.track(new THREE.MeshStandardMaterial({
      color: "#f2d8a8", roughness: 0.8, emissive: "#ffca7a", emissiveIntensity: 1.4,
      side: THREE.DoubleSide,
    }));
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.29, 0.36, 24, 1, true), shadeMat);
    shade.position.y = 0.72;
    lampGroup.add(lampBase, lampStem, shade);
    lampGroup.position.set(2.35, 0.96, -1.05);
    S.scene.add(lampGroup);

    S.camera.fov = 38;
    S.camera.position.set(0.5, 2.35, 5.7);
    S.target.set(0.1, 1.95, -0.9);

    let luminance = 0;
    let roomLight = 1;
    return {
      update(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        // 点灯中(充電)→消灯→残光が指数的に弱まる
        const lit = local < LIGHTS_OUT ? 1 : 1 - smoothstep(LIGHTS_OUT, LIGHTS_OUT + 0.18, local);
        roomLight = lit;
        const dark = 0.035;
        studio.key.intensity = baseKey * lerp(dark, 1, lit);
        studio.pool.intensity = basePool * lerp(dark, 1, lit);
        studio.hemi.intensity = baseHemi * lerp(0.12, 1, lit);
        studio.rim.intensity = baseRim * lerp(0.1, 1, lit);
        shadeMat.emissiveIntensity = 1.4 * lit;
        if (local < LIGHTS_OUT) {
          // 充電中は素材そのものの色が見える
          luminance = 0.12 * clamp(local / LIGHTS_OUT);
        } else if (on) {
          luminance = Math.exp(-(local - LIGHTS_OUT) / 1.05);
        } else {
          luminance = 0;
        }
        glowMat.emissiveIntensity = luminance * 2.3;
      },
      hud(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        return {
          tag: on ? "消灯後も光ってゆっくり弱まる" : "消灯で即座に暗い",
          lines: [
            `t ${fmt.sec(local)} / ${LOOP}s`,
            local < LIGHTS_OUT
              ? `点灯中(充電中)· 部屋の明るさ ${fmt.pct(roomLight)}`
              : `消灯後 ${fmt.sec(local - LIGHTS_OUT)} · 残光の明るさ ${fmt.pct(luminance)}`,
          ],
        };
      },
      select: [moon],
    };
  },
};
export default demo;
