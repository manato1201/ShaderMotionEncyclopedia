// UV島の詰め込み配置・パッキング(Three.js)
// 木箱と樽のテクスチャ。on は UV 島を隙間なく詰めた配置で、どの面も
// チェッカーの大きさ(テクセル密度)がそろいラベルも鮮明。
// off は空きの多い配置で、正面はぼやけ、側面は引き伸ばされる。
// 後ろの板はそのテクスチャアトラスそのもの。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 4;

/** 島の矩形(アトラス上の配置)。面積率から空き率を出す */
const ISLANDS_ON: [number, number, number, number][] = [
  [0.02, 0.02, 0.46, 0.46], [0.5, 0.02, 0.48, 0.3], [0.5, 0.34, 0.3, 0.3],
  [0.02, 0.5, 0.3, 0.48], [0.34, 0.66, 0.3, 0.32], [0.82, 0.34, 0.16, 0.3],
  [0.66, 0.66, 0.32, 0.32], [0.34, 0.5, 0.14, 0.14],
];
const ISLANDS_OFF: [number, number, number, number][] = [
  [0.04, 0.04, 0.24, 0.24], [0.62, 0.08, 0.2, 0.16], [0.3, 0.55, 0.18, 0.18],
  [0.7, 0.62, 0.16, 0.24], [0.08, 0.72, 0.14, 0.14],
];
const coverage = (islands: [number, number, number, number][]) =>
  islands.reduce((a, [, , w, h]) => a + w * h, 0);
export const COVERAGE_ON = coverage(ISLANDS_ON);
export const COVERAGE_OFF = coverage(ISLANDS_OFF);

function crateTexture(size: number, blurry: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  // 木の板
  for (let i = 0; i < 5; i++) {
    g.fillStyle = ["#a97a4e", "#9a6c42", "#b58558", "#a17145", "#9a6c42"][i]!;
    g.fillRect(0, (size / 5) * i, size, size / 5);
    g.fillStyle = "rgba(60,38,20,0.55)";
    g.fillRect(0, (size / 5) * i, size, Math.max(2, size / 128));
  }
  // 枠と斜めの補強
  g.strokeStyle = "#6e4c2c";
  g.lineWidth = size / 18;
  g.strokeRect(size / 36, size / 36, size - size / 18, size - size / 18);
  g.beginPath();
  g.moveTo(0, size); g.lineTo(size, 0);
  g.stroke();
  // ラベル
  g.fillStyle = "#efe6d2";
  g.fillRect(size * 0.3, size * 0.38, size * 0.4, size * 0.24);
  g.fillStyle = "#b5543f";
  g.fillRect(size * 0.34, size * 0.43, size * 0.32, size * 0.05);
  g.fillStyle = "#3a4149";
  for (let i = 0; i < 3; i++) g.fillRect(size * 0.34, size * (0.51 + i * 0.04), size * (0.28 - i * 0.05), size * 0.018);
  // テクセル密度が読めるチェッカーの帯
  const cell = size / 16;
  for (let x = 0; x < 16; x++) {
    g.fillStyle = x % 2 ? "#20242a" : "#e8e2d4";
    g.fillRect(x * cell, size - cell, cell, cell);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (blurry) tex.magFilter = THREE.LinearFilter;
  return tex;
}

function atlasTexture(islands: [number, number, number, number][]): THREE.CanvasTexture {
  const n = 512;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  g.fillStyle = "#20242a";
  g.fillRect(0, 0, n, n);
  const cols = ["#3fd8c7", "#ffb056", "#9a8cff", "#ff8f6b", "#6fb7ff", "#a8d86f", "#ff6f91", "#ffd166"];
  islands.forEach(([x, y, w, h], i) => {
    g.fillStyle = cols[i % cols.length]!;
    g.globalAlpha = 0.85;
    g.fillRect(x * n, y * n, w * n, h * n);
    g.globalAlpha = 1;
    g.strokeStyle = "#e8e2d4";
    g.lineWidth = 2;
    g.strokeRect(x * n, y * n, w * n, h * n);
    // 島の中のチェッカー
    g.fillStyle = "rgba(20,24,30,0.35)";
    const cell = 16;
    for (let cy = 0; cy < h * n / cell; cy++) {
      for (let cx = 0; cx < w * n / cell; cx++) {
        if ((cx + cy) % 2) g.fillRect(x * n + cx * cell, y * n + cy * cell, cell, cell);
      }
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPackedCrate() {
  const group = new THREE.Group();
  const packedTex = crateTexture(1024, false);
  const blurryTex = crateTexture(64, true);
  const packedMat = new THREE.MeshStandardMaterial({ map: packedTex, roughness: 0.8 });
  const blurryMat = new THREE.MeshStandardMaterial({ map: blurryTex, roughness: 0.8 });
  const stretchedTex = crateTexture(256, false);
  stretchedTex.wrapS = stretchedTex.wrapT = THREE.RepeatWrapping;
  stretchedTex.repeat.set(0.35, 2.2);
  const stretchedMat = new THREE.MeshStandardMaterial({ map: stretchedTex, roughness: 0.8 });

  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.35, 1.35),
    [packedMat, packedMat, packedMat, packedMat, packedMat, packedMat],
  );
  crate.position.set(-0.85, 0.68, 0.35);
  crate.castShadow = crate.receiveShadow = true;
  group.add(crate);
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95),
    [packedMat, packedMat, packedMat, packedMat, packedMat, packedMat]);
  crate2.position.set(-0.75, 1.83, 0.3);
  crate2.rotation.y = 0.4;
  crate2.castShadow = true;
  group.add(crate2);

  // 樽
  const barrelMat = new THREE.MeshStandardMaterial({ map: packedTex, roughness: 0.8 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.25, 36), barrelMat);
  barrel.position.set(0.75, 0.63, 0.55);
  barrel.castShadow = barrel.receiveShadow = true;
  group.add(barrel);
  for (const y of [0.25, 0.63, 1.0]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.025, 10, 48),
      new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.5, metalness: 0.7 }));
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(0.75, y, 0.55);
    group.add(hoop);
  }

  // テクスチャアトラスの板
  const atlasOn = atlasTexture(ISLANDS_ON);
  const atlasOff = atlasTexture(ISLANDS_OFF);
  const atlasMat = new THREE.MeshStandardMaterial({ map: atlasOn, roughness: 0.6 });
  const atlas = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.9, 0.06), atlasMat);
  atlas.position.set(1.15, 1.75, -1.15);
  atlas.rotation.y = -0.28;
  atlas.castShadow = true;
  group.add(atlas);

  return {
    group,
    update(t: number, on: boolean) {
      const mats = on
        ? [packedMat, packedMat, packedMat, packedMat, packedMat, packedMat]
        : [stretchedMat, stretchedMat, blurryMat, blurryMat, blurryMat, stretchedMat];
      crate.material = mats;
      crate2.material = mats;
      barrelMat.map = on ? packedTex : blurryTex;
      atlasMat.map = on ? atlasOn : atlasOff;
      group.rotation.y = Math.sin(phase(t, LOOP) * TAU) * 0.22;
    },
  };
}
