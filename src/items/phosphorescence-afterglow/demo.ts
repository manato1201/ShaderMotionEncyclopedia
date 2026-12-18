/* 蓄光の残光。明かりで充電した星型シールと蓄光石が、消灯後も
   緑に光りながらゆっくり弱まっていく。off は消灯と同時に真っ暗になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, rng, smoothstep } from "../../kit/math";
import { model } from "../../kit/models";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const LIGHTS_OUT = 1.25;

/** ふくらんだ星シール(角を面取りする) */
function starGeometry(r: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.5;
    const a = (i / 10) * TAU - Math.PI / 2;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: r * 0.2,
    bevelSize: r * 0.1,
    bevelSegments: 4,
  });
}

/** 壁紙: 細い縦縞と小さな点 */
function wallpaper(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const r = rng(31);
  g.fillStyle = "#6f859d";
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) {
    g.fillStyle = "rgba(255,255,255,0.055)";
    g.fillRect(x, 0, 26, 512);
    g.fillStyle = "rgba(20,30,50,0.12)";
    g.fillRect(x + 31, 0, 2, 512);
    for (let y = 24; y < 512; y += 64) {
      g.fillStyle = "rgba(236,240,250,0.2)";
      g.beginPath();
      g.arc(x + 48, y + ((x / 64) % 2) * 32, 2.6, 0, TAU);
      g.fill();
    }
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.045)";
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
  return c;
}

/** 板張りの床: 板ごとの色むらと木目 */
function planks(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const r = rng(47);
  for (let row = 0; row < 8; row++) {
    const y = row * 128;
    let x = -r() * 420;
    while (x < 1024) {
      const len = 340 + r() * 360;
      g.fillStyle = `hsl(${24 + r() * 8}, ${34 + r() * 10}%, ${21 + r() * 9}%)`;
      g.fillRect(x, y, len, 128);
      for (let k = 0; k < 26; k++) {
        g.strokeStyle = `rgba(20,10,4,${0.08 + r() * 0.16})`;
        g.lineWidth = 0.8 + r() * 1.8;
        const gy = y + r() * 128;
        g.beginPath();
        g.moveTo(x, gy);
        g.bezierCurveTo(x + len * 0.3, gy + (r() - 0.5) * 16, x + len * 0.7, gy + (r() - 0.5) * 16, x + len, gy);
        g.stroke();
      }
      g.fillStyle = "rgba(0,0,0,0.55)";
      g.fillRect(x, y, 3, 128);
      x += len;
    }
    g.fillStyle = "rgba(0,0,0,0.55)";
    g.fillRect(0, y, 1024, 3);
  }
  return c;
}

/** 丸い敷物: 同心の帯と放射状の織り目 */
function rugWeave(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const r = rng(59);
  const bands: [number, string][] = [
    [256, "#6d3640"], [240, "#d8c6a4"], [226, "#8a4a52"], [176, "#c79a78"],
    [164, "#7a3e49"], [108, "#d8c6a4"], [98, "#8a4a52"], [44, "#c79a78"],
  ];
  for (const [radius, color] of bands) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(256, 256, radius, 0, TAU);
    g.fill();
  }
  for (let i = 0; i < 16000; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * 254;
    g.strokeStyle = r() < 0.5 ? "rgba(255,240,220,0.12)" : "rgba(30,8,12,0.16)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(256, 256, d, a, a + 4 / Math.max(d, 20));
    g.stroke();
  }
  return c;
}

const demo: Demo = {
  id: "phosphorescence-afterglow",
  still: 2.3,
  models: ["GothicBed_01", "ClassicNightstand_01", "vintage_oil_lamp"],
  setup(S) {
    const studio = S.studio({
      floor: "none", keyAzimuth: -35, keyElevation: 46, keyIntensity: 2.5,
      rim: 0.8, env: 0.25, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.8, 0),
    });
    const baseKey = studio.key.intensity;
    const basePool = studio.pool.intensity;
    const baseHemi = studio.hemi.intensity;
    const baseRim = studio.rim.intensity;
    const baseEnv = S.scene.environmentIntensity;

    // 子供部屋: 壁紙の壁・板張りの床・丸い敷物
    const textureOf = (canvas: HTMLCanvasElement, rx: number, ry: number) => {
      const t = S.track(new THREE.CanvasTexture(canvas));
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 8;
      return t;
    };
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 5),
      S.track(new THREE.MeshStandardMaterial({ map: textureOf(wallpaper(), 4.4, 2), roughness: 0.95 })),
    );
    wall.position.set(0, 2.5, -2.0);
    wall.receiveShadow = true;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 7),
      S.track(new THREE.MeshStandardMaterial({ map: textureOf(planks(), 2.4, 1.5), roughness: 0.55 })),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.004, 1.5);
    floor.receiveShadow = true;
    const skirting = new THREE.Mesh(new THREE.BoxGeometry(11, 0.16, 0.05), S.mat.ceramic("#d9d2c2"));
    skirting.position.set(0, 0.08, -1.975);
    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.025, 96),
      S.track(new THREE.MeshStandardMaterial({ map: textureOf(rugWeave(), 1, 1), roughness: 0.98 })),
    );
    rug.position.set(0.95, 0.018, 0.45);
    rug.scale.set(1.25, 1, 0.8);
    rug.receiveShadow = true;
    S.scene.add(wall, floor, skirting, rug);

    const bed = model("GothicBed_01", S.track);
    bed.scale.setScalar(1.38);
    bed.rotation.y = Math.PI / 2;
    bed.position.set(-1.55, 0, -0.85);
    S.scene.add(bed);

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
      const size = 0.085 + starRand() * 0.095;
      const star = new THREE.Mesh(starGeometry(size), glowMat);
      // 10 列 × 3 段の升目の中でずらす(重ならず、並びも揃いすぎない)
      const col = i % 10;
      const row = Math.floor(i / 10);
      let x = -3.55 + col * 0.72 + (starRand() - 0.5) * 0.4;
      const y = 2.3 + row * 0.62 + (col % 2) * 0.24 + (starRand() - 0.5) * 0.22;
      if (x > 1.9 && y > 2.75) x -= 4.9 - row * 0.4; // 月のまわりは空ける
      star.position.set(x, y, -1.97);
      star.rotation.z = starRand() * TAU;
      stars.push(star);
      S.scene.add(star);
    }
    // 三日月(外側の弧と内側の弧を結ぶ)
    const moonShape = new THREE.Shape();
    moonShape.absarc(0, 0, 0.42, Math.PI * 0.42, Math.PI * 1.58, false);
    const horn = 0.42 * Math.sin(Math.PI * 0.42);
    const hornX = 0.42 * Math.cos(Math.PI * 0.42);
    moonShape.quadraticCurveTo(-0.34, 0, hornX, horn);
    const moon = new THREE.Mesh(
      new THREE.ExtrudeGeometry(moonShape, {
        depth: 0.01, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.014, bevelSegments: 4, curveSegments: 48,
      }),
      glowMat,
    );
    moon.position.set(2.75, 3.35, -1.97);
    moon.rotation.z = -0.35;
    S.scene.add(moon);

    // 脇机と蓄光石の瓶、オイルランプ
    const stand = model("ClassicNightstand_01", S.track);
    stand.scale.setScalar(1.45);
    stand.position.set(1.85, 0, -1.3);
    S.scene.add(stand);
    const TOP = 0.7 * 1.45;

    const jarProfile = (
      [
        [0.0, 0.0],
        [0.2, 0.0],
        [0.255, 0.05],
        [0.262, 0.34],
        [0.235, 0.44],
        [0.16, 0.5],
        [0.155, 0.56],
        [0.175, 0.575],
      ] as const
    ).map(([r, y]) => new THREE.Vector2(r, y));
    const jar = new THREE.Mesh(
      new THREE.LatheGeometry(jarProfile, 48).scale(0.82, 0.82, 0.82),
      S.track(new THREE.MeshPhysicalMaterial({
        color: "#dcecf4", transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1,
        side: THREE.DoubleSide, depthWrite: false,
      })),
    );
    jar.position.set(1.63, TOP, -1.2);
    jar.renderOrder = 2;
    S.scene.add(jar);
    const stoneGeo = new THREE.IcosahedronGeometry(1, 0);
    const stoneRand = rng(23);
    for (let i = 0; i < 46; i++) {
      const stone = new THREE.Mesh(stoneGeo, glowMat);
      const a = stoneRand() * TAU;
      const r = Math.sqrt(stoneRand()) * 0.145;
      const s = 0.031 + stoneRand() * 0.023;
      stone.position.set(1.63 + Math.cos(a) * r, TOP + 0.037 + (i / 46) * 0.22, -1.2 + Math.sin(a) * r);
      stone.scale.set(s, s * 0.7, s * 0.9);
      stone.rotation.set(stoneRand() * TAU, stoneRand() * TAU, stoneRand() * TAU);
      S.scene.add(stone);
    }

    const lamp = model("vintage_oil_lamp", S.track);
    lamp.scale.setScalar(1.45);
    lamp.position.set(2.07, TOP, -1.34);
    let flame: THREE.MeshStandardMaterial | null = null;
    let flameMesh: THREE.Object3D | null = null;
    lamp.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = mesh.material as THREE.MeshStandardMaterial;
      if (m.name.endsWith("_glass")) {
        m.transparent = true;
        m.opacity = 0.2;
        m.depthWrite = false;
        mesh.castShadow = false;
      } else if (m.name.endsWith("_flame")) {
        flame = m;
        flameMesh = mesh;
        m.emissive.set("#ffb35c");
        m.emissiveMap = m.map;
        mesh.castShadow = false;
      }
    });
    const lampLight = new THREE.PointLight("#ffb46a", 0, 6, 1.6);
    lampLight.position.set(2.07, TOP + 0.75, -1.15);
    S.scene.add(lamp, lampLight);

    S.camera.fov = 38;
    S.camera.position.set(0.5, 2.3, 5.9);
    S.target.set(0.1, 1.75, -0.9);

    let luminance = 0;
    let roomLight = 1;
    return {
      update(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        // 点灯中(充電)→消灯→残光が指数的に弱まる
        const lit = local < LIGHTS_OUT ? 1 : 1 - smoothstep(LIGHTS_OUT, LIGHTS_OUT + 0.18, local);
        roomLight = lit;
        const dark = 0.035;
        S.scene.environmentIntensity = baseEnv * lerp(0.08, 1, lit);
        studio.key.intensity = baseKey * lerp(dark, 1, lit);
        studio.pool.intensity = basePool * lerp(dark, 1, lit);
        studio.hemi.intensity = baseHemi * lerp(0.12, 1, lit);
        studio.rim.intensity = baseRim * lerp(0.1, 1, lit);
        // 炎を消すと部屋が暗くなる
        lampLight.intensity = 3.2 * lit;
        if (flame) flame.emissiveIntensity = 3.5 * lit;
        if (flameMesh) flameMesh.visible = lit > 0.05;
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
