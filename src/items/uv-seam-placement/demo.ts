/* UV の継ぎ目を目立たない場所へ。地球儀の継ぎ目が海の真ん中(裏側)に
   ある(on)と、大陸を真っ二つに切る正面にある(off)比較。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;

/** 大陸らしい塊を描いた地球テクスチャ。u=0 の縁が継ぎ目 */
function earthTexture(track: <T extends { dispose(): void }>(x: T) => T): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const ocean = g.createLinearGradient(0, 0, 0, H);
  ocean.addColorStop(0, "#7fb3d5");
  ocean.addColorStop(0.5, "#3a7ca5");
  ocean.addColorStop(1, "#7fb3d5");
  g.fillStyle = ocean;
  g.fillRect(0, 0, W, H);
  const rand = rng(31);
  // 大陸: 塊の集まり。継ぎ目(u=0/1)を跨ぐ大陸を 1 つ置く
  const continents: [number, number, number][] = [
    [0.0, 0.38, 0.16], // 継ぎ目を跨ぐ大陸
    [0.24, 0.32, 0.13],
    [0.38, 0.62, 0.10],
    [0.55, 0.36, 0.15],
    [0.68, 0.66, 0.09],
    [0.84, 0.42, 0.12],
  ];
  for (const [cu, cv, size] of continents) {
    for (let i = 0; i < 26; i++) {
      const a = rand() * TAU;
      const r = Math.sqrt(rand()) * size;
      const x = (cu + Math.cos(a) * r) * W;
      const y = (cv + Math.sin(a) * r * 0.72) * H;
      const rad = (0.02 + rand() * 0.045) * W;
      g.fillStyle = i % 4 ? "#5d9450" : "#a8a06a";
      for (const ox of [-W, 0, W]) {
        g.beginPath();
        g.ellipse(x + ox, y, rad, rad * 0.75, a, 0, TAU);
        g.fill();
      }
    }
  }
  // 極の氷
  g.fillStyle = "#eef4f8";
  g.fillRect(0, 0, W, H * 0.055);
  g.fillRect(0, H * 0.945, W, H * 0.055);
  // 経緯線(歪みと継ぎ目が読める)
  g.strokeStyle = "rgba(255,255,255,0.35)";
  g.lineWidth = 1.5;
  for (let i = 0; i <= 12; i++) {
    g.beginPath();
    g.moveTo((i / 12) * W, 0);
    g.lineTo((i / 12) * W, H);
    g.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    g.beginPath();
    g.moveTo(0, (i / 6) * H);
    g.lineTo(W, (i / 6) * H);
    g.stroke();
  }
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "uv-seam-placement",
  still: 1.6,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      focus: new THREE.Vector3(0, 1.9, 0),
    });

    // 地球儀の台と軸
    const stand = new THREE.Group();
    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 0.18, 40), S.mat.ceramic("#6b4a33"));
    baseDisc.position.y = 0.09;
    baseDisc.castShadow = true;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.75, 16), S.mat.metal("stone"));
    pillar.position.y = 0.55;
    const meridian = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.035, 10, 96, Math.PI), S.mat.metal("amber"));
    meridian.position.y = 2.05;
    meridian.rotation.z = Math.PI / 2 + 0.41;
    meridian.rotation.y = 0.5;
    stand.add(baseDisc, pillar, meridian);
    S.scene.add(stand);

    const globeGroup = new THREE.Group();
    globeGroup.position.y = 2.05;
    globeGroup.rotation.z = 0.41; // 地軸の傾き
    S.scene.add(globeGroup);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1.32, 72, 48),
      S.track(new THREE.MeshStandardMaterial({
        map: earthTexture(S.track), roughness: 0.55,
      })),
    );
    globe.castShadow = true;
    globeGroup.add(globe);

    // 継ぎ目の線(赤道を横切る経線として光る)
    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(1.335, 0.014, 8, 128),
      S.mat.glow("coral", 2.4),
    );
    // 球の uv 継ぎ目は -X 側の経線。輪をその経線に合わせる
    seam.rotation.y = 0; // uv 継ぎ目は -X 側の経線(XY 平面の輪)
    const seamHolder = new THREE.Group();
    seamHolder.add(seam);
    globeGroup.add(seamHolder);

    // 机と本・地図の巻物(実景)
    const desk = S.props.block(5.6, 0.16, 2.6, S.mat.ceramic("#8a6a4e"));
    desk.position.set(0, -0.1, 0.5);
    S.scene.add(desk);
    const book = S.props.block(0.95, 0.16, 0.7, S.mat.ceramic("#7a4a3a"));
    book.position.set(2.15, 0.06, 0.9);
    book.rotation.y = -0.4;
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 20), S.mat.ceramic("bone"));
    scroll.rotation.z = Math.PI / 2;
    scroll.rotation.y = 0.5;
    scroll.position.set(-2.2, 0.12, 1.0);
    scroll.castShadow = true;
    S.scene.add(book, scroll);

    S.camera.fov = 40;
    S.camera.position.set(0.8, 2.9, 6.2);
    S.target.set(0, 1.95, 0);

    return {
      update(t, on) {
        // ゆっくり首を振る回転(整数周期)。継ぎ目の向きだけが on/off で違う
        const sway = Math.sin((t / LOOP) * TAU) * 0.38;
        // on: 継ぎ目は裏側(海の真ん中)。off: 正面で大陸を切る
        const seamAngle = on ? -Math.PI / 2 + sway : Math.PI / 2 + sway;
        globe.rotation.y = seamAngle;
        seamHolder.rotation.y = seamAngle;
      },
      hud(t, on) {
        const sway = Math.sin((t / LOOP) * TAU) * 0.38;
        const seamDeg = on ? 180 + THREE.MathUtils.radToDeg(sway) : THREE.MathUtils.radToDeg(sway);
        return {
          tag: on ? "継ぎ目は裏側の海に隠れる" : "継ぎ目が正面の大陸を切る",
          lines: [
            `継ぎ目の向き ${fmt.deg(seamDeg)} (正面=0°)`,
            `地軸の傾き 23.4° · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [globe],
    };
  },
};
export default demo;
