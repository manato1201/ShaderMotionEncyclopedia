/* 法線マップ。平らなレンガ壁が、法線の傾きだけで凹凸に見える(on)。
   off は同じ壁がのっぺり平ら。ランプが揺れて陰影の動きで凹凸が読める。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const BRICKS_X = 6;
const BRICKS_Y = 8;

/** レンガの高さ場から色マップと法線マップを作る */
function brickMaps(track: <T extends { dispose(): void }>(x: T) => T) {
  const N = 512;
  const height = new Float32Array(N * N);
  const colorC = document.createElement("canvas");
  colorC.width = colorC.height = N;
  const g = colorC.getContext("2d")!;
  const rand = rng(11);
  const bw = N / BRICKS_X;
  const bh = N / BRICKS_Y;
  const mortar = 7;
  // 目地を低く、レンガ面を高く。レンガごとに高さと色を少し変える
  g.fillStyle = "#b8ab98";
  g.fillRect(0, 0, N, N);
  for (let row = 0; row < BRICKS_Y; row++) {
    const offset = row % 2 ? bw / 2 : 0;
    for (let col = -1; col < BRICKS_X + 1; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      const tone = 0.82 + rand() * 0.36;
      const r = Math.round(168 * tone);
      const gg = Math.round(84 * tone);
      const b = Math.round(62 * tone);
      g.fillStyle = `rgb(${r},${gg},${b})`;
      g.fillRect(x + mortar / 2, y + mortar / 2, bw - mortar, bh - mortar);
      const hBase = 0.75 + rand() * 0.25;
      for (let py = 0; py < bh; py++) {
        for (let px = 0; px < bw; px++) {
          const ix = ((Math.floor(x + px) % N) + N) % N;
          const iy = Math.floor(y + py) % N;
          const inBrick = px > mortar / 2 && px < bw - mortar / 2
            && py > mortar / 2 && py < bh - mortar / 2;
          // 面のざらつき
          const grain = (rand() - 0.5) * 0.08;
          height[iy * N + ix] = inBrick ? hBase + grain : 0.12 + grain * 0.4;
        }
      }
    }
  }
  // 高さの勾配から法線へ
  const normalC = document.createElement("canvas");
  normalC.width = normalC.height = N;
  const ng = normalC.getContext("2d")!;
  const img = ng.createImageData(N, N);
  const strength = 2.6;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const xl = height[y * N + ((x - 1 + N) % N)]!;
      const xr = height[y * N + ((x + 1) % N)]!;
      const yu = height[((y - 1 + N) % N) * N + x]!;
      const yd = height[((y + 1) % N) * N + x]!;
      const nx = (xl - xr) * strength;
      const ny = (yd - yu) * strength;
      const inv = 1 / Math.hypot(nx, ny, 1);
      const i = (y * N + x) * 4;
      img.data[i] = (nx * inv * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * inv * 0.5 + 0.5) * 255;
      img.data[i + 2] = (inv * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ng.putImageData(img, 0, 0);
  const colorTex = track(new THREE.CanvasTexture(colorC));
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;
  const normalTex = track(new THREE.CanvasTexture(normalC));
  normalTex.anisotropy = 8;
  return { colorTex, normalTex };
}

const demo: Demo = {
  id: "normal-map-bump",
  still: 1.5,
  setup(S) {
    S.studio({
      floor: "plain",
      keyIntensity: 1.1,
      env: 0.18,
      focus: new THREE.Vector3(0, 1.9, -1),
    });

    const { colorTex, normalTex } = brickMaps(S.track);
    const wallMat = S.track(new THREE.MeshStandardMaterial({
      map: colorTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1, 1),
      roughness: 0.92,
    }));
    // 壁は薄い箱。横から見ると平らなままなのが分かる
    const wall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 0.18), wallMat);
    wall.position.set(0, 1.95, -1.6);
    wall.receiveShadow = true;
    wall.castShadow = true;
    S.scene.add(wall);

    // 窓と植木鉢(壁の実景としての手がかり)
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.5, 0.1), S.mat.ceramic("bone"));
    winFrame.position.set(-1.7, 2.5, -1.48);
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.3),
      S.track(new THREE.MeshStandardMaterial({
        color: "#bcd9ea", emissive: "#8fb8cc", emissiveIntensity: 0.55, roughness: 0.2,
      })),
    );
    winGlass.position.set(-1.7, 2.5, -1.42);
    S.scene.add(winFrame, winGlass);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.45, 18), S.mat.ceramic("coral"));
    pot.position.set(1.85, 0.23, -0.7);
    pot.castShadow = true;
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 24, 18),
      S.track(new THREE.MeshStandardMaterial({ color: "#3f7a44", roughness: 1 })),
    );
    bush.position.set(1.85, 0.95, -0.7);
    bush.castShadow = true;
    S.scene.add(pot, bush);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(8, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#8a8d90", roughness: 1 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);

    // 揺れるランプ(光の向きが変わると凹凸の陰影が動く)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(2.3, 3.9, 0.6);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 8), S.mat.matte("ink"));
    cord.position.y = -0.55;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.36, 24, 1, true), S.mat.metal("graphite"));
    shade.position.y = -1.15;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), S.mat.glow("amber", 3));
    bulb.position.y = -1.28;
    const lampLight = new THREE.PointLight("#ffd9a0", 26, 0, 1.8);
    lampLight.position.y = -1.3;
    lampLight.castShadow = true;
    lampGroup.add(cord, shade, bulb, lampLight);
    S.scene.add(lampGroup);

    S.camera.fov = 40;
    S.camera.position.set(1.9, 2.3, 4.6);
    S.target.set(-0.2, 1.9, -1.2);

    return {
      update(t, on) {
        wallMat.normalScale.setScalar(on ? 1 : 0);
        lampGroup.rotation.z = Math.sin((t / LOOP) * TAU) * 0.42;
        lampGroup.rotation.x = Math.cos((t / LOOP) * TAU) * 0.18;
      },
      hud(t, on) {
        const swing = THREE.MathUtils.radToDeg(Math.sin((t / LOOP) * TAU) * 0.42);
        return {
          tag: on ? "平らな壁がレンガの凹凸に見える" : "同じ壁がのっぺり平ら",
          lines: [
            `normalScale ${on ? "1.00" : "0.00"} · レンガ ${BRICKS_X * BRICKS_Y} 個 · 壁の厚み 0.18m`,
            `ランプの揺れ ${fmt.num(swing, 0)}° · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [wall],
    };
  },
};
export default demo;
