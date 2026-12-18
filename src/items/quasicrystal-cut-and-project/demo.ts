/* 準結晶タイル(10回対称の模様)。繰り返しの周期がないのに秩序のある
   模様が壁一面に広がる。off は普通の格子タイルの繰り返し。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

/** 5 方向の波の重ね合わせで準結晶らしい模様を描く */
function quasiTexture(): THREE.CanvasTexture {
  const n = 640;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const img = g.createImageData(n, n);
  const dirs = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * TAU;
    return [Math.cos(a), Math.sin(a)] as const;
  });
  const palette: [number, number, number][] = [
    [38, 84, 110],
    [62, 140, 160],
    [232, 220, 196],
    [201, 162, 74],
    [122, 78, 126],
  ];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = (x / n - 0.5) * 26;
      const py = (y / n - 0.5) * 26;
      let v = 0;
      for (const [dx, dy] of dirs) v += Math.cos(px * dx + py * dy);
      v /= 5; // -1..1
      const band = Math.floor(((v + 1) / 2) * palette.length * 1.6) % palette.length;
      const col = palette[band]!;
      // 帯の境目を目地らしく暗くする
      const frac = (((v + 1) / 2) * palette.length * 1.6) % 1;
      const edge = frac < 0.07 || frac > 0.93 ? 0.45 : 1;
      const idx = (y * n + x) * 4;
      img.data[idx] = col[0] * edge;
      img.data[idx + 1] = col[1] * edge;
      img.data[idx + 2] = col[2] * edge;
      img.data[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function gridTexture(): THREE.CanvasTexture {
  const n = 640;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const cols = ["#3e8ca0", "#e8dcc4", "#c9a24a", "#26546e"];
  const cell = n / 8;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      g.fillStyle = cols[(x + y * 2) % cols.length]!;
      g.fillRect(x * cell, y * cell, cell, cell);
      g.strokeStyle = "rgba(30,34,40,0.55)";
      g.lineWidth = 5;
      g.strokeRect(x * cell, y * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "quasicrystal-cut-and-project",
  still: 2.4,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -32, keyElevation: 44, keyIntensity: 2.1,
      rim: 0.6, env: 0.2, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.9, -0.8),
    });
    // タイル壁(主役)
    const quasiTex = S.track(quasiTexture());
    const gridTex = S.track(gridTexture());
    const wallMat = S.track(new THREE.MeshStandardMaterial({ map: quasiTex, roughness: 0.32, metalness: 0.05 }));
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.9), wallMat);
    wall.position.set(0, 2.15, -2.3);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const frameMat = S.mat.matte("#3a3f47");
    for (const [w, h, x, y] of [
      [6.6, 0.14, 0, 4.17], [6.6, 0.14, 0, 0.13],
      [0.14, 4.1, -3.27, 2.15], [0.14, 4.1, 3.27, 2.15],
    ] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), frameMat);
      bar.position.set(x, y, -2.26);
      S.scene.add(bar);
    }
    // 光の帯が壁を横切って釉薬の艶を見せる
    const sheenMat = new THREE.MeshBasicMaterial({
      color: "#ffffff", transparent: true, opacity: 0.13, depthWrite: false, fog: false,
    });
    S.track(sheenMat);
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 4.4), sheenMat);
    sheen.rotation.z = 0.32;
    sheen.position.set(-3, 2.15, -2.24);
    sheen.renderOrder = 2;
    S.scene.add(sheen);

    // カウンターと椅子、観葉植物
    const counter = new THREE.Group();
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 1.05), S.mat.matte("#5d4630"));
    counterTop.position.y = 1.06;
    counterTop.castShadow = true;
    counterTop.receiveShadow = true;
    const counterBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 0.9), S.mat.matte("#39424e"));
    counterBody.position.y = 0.53;
    counter.add(counterTop, counterBody);
    counter.position.set(0, 0, -1.15);
    S.scene.add(counter);
    for (const x of [-1.55, 0, 1.55]) {
      const stool = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), S.mat.ceramic("#a34a3c"));
      seat.position.y = 0.78;
      seat.castShadow = true;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.78, 12), S.mat.metal("#5a616b"));
      leg.position.y = 0.39;
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.05, 24), S.mat.metal("#3a3f47"));
      foot.position.y = 0.025;
      stool.add(seat, leg, foot);
      stool.position.set(x, 0, -0.15);
      S.scene.add(stool);
      // カウンターの上のカップ
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.13, 18), S.mat.ceramic("#f2ede2"));
      cup.position.set(x + 0.35, 1.18, -1.2);
      cup.castShadow = true;
      S.scene.add(cup);
    }
    for (const x of [-2.35, 2.35]) {
      const lampGroup = new THREE.Group();
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 8), frameMat);
      cord.position.y = 0.55;
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.34, 24, 1, true), S.mat.metal("#c9a24a"));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), S.mat.glow("#ffe9c4", 2.6));
      bulb.position.y = -0.14;
      lampGroup.add(cord, shade, bulb);
      lampGroup.position.set(x, 3.55, -1.0);
      S.scene.add(lampGroup);
    }
    const plant = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.23, 0.48, 20), S.mat.ceramic("#7a4e7e"));
    pot.position.y = 0.24;
    pot.castShadow = true;
    plant.add(pot);
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.95, 8), S.mat.ceramic("#3d6e4a"));
      const a = (i / 9) * TAU;
      leaf.position.set(Math.cos(a) * 0.16, 0.85, Math.sin(a) * 0.16);
      leaf.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5);
      plant.add(leaf);
    }
    plant.position.set(3.05, 0, -0.55);
    S.scene.add(plant);

    S.camera.fov = 38;
    S.camera.position.set(0.65, 2.35, 4.9);
    S.target.set(0, 2.0, -1.4);
    const baseCam = S.camera.position.clone();
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        wallMat.map = on ? quasiTex : gridTex;
        // 艶の帯が往復する
        sheen.position.x = Math.sin(a) * 3.1;
        sheenMat.opacity = 0.1 + Math.abs(Math.cos(a)) * 0.06;
        S.camera.position.set(baseCam.x + Math.sin(a) * 0.5, baseCam.y + Math.sin(a * 2) * 0.08, baseCam.z);
      },
      hud(t, on) {
        return {
          tag: on ? "周期のない10回対称の準結晶模様" : "普通の格子タイルの繰り返し",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? "5方向の波の重ね · 同じ並びは二度と現れない" : "8×8 の格子 · 周期 0.8 単位で繰り返す",
          ],
        };
      },
      select: [wall],
    };
  },
};
export default demo;
