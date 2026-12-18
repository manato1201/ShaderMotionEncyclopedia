// デカール投影(Three.js)
// GLSL は shaders/decal-projection.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uTime を進めると動き、uOn を 0 にすると比較用の「効果なし」になる。光と霧の uniform はデモの舞台と共有する(bind)。
import * as THREE from "three";
import source from "../../../shaders/decal-projection.glsl?raw";
import { splitStages } from "../../kit/glsl";
import { pineGeometries, rockGeometry } from "../../kit/nature";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 6;

export function createDecalProjectionMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uOpacity: { value: 0.92 },
      uFade: { value: 0.18 },
      uProjMatrix: { value: new THREE.Matrix4() },
      uDecalTex: { value: null },
      uProjDir: { value: new THREE.Vector3(0, 0, -1) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

/** 種つきの決定的なノイズ(JS 側の地形・配置用) */
export function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export function vnoise2(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
export function fbm2(x: number, y: number, oct = 4): number {
  let v = 0, amp = 0.5, fx = x, fy = y;
  for (let i = 0; i < oct; i++) {
    v += amp * vnoise2(fx, fy);
    fx = fx * 2.03 + 11.7; fy = fy * 2.03 + 5.3;
    amp *= 0.5;
  }
  return v;
}

/** 高さ関数 h(x, z) で板を変形した地形。法線は再計算する(斜面判定に使う) */
export function terrainGeometry(
  w: number, d: number, sx: number, sz: number,
  h: (x: number, z: number) => number,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(w, d, sx, sz);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, h(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  return geo;
}



/** 空のグラデーション球(内側から見る) */
export function skyDome(top: string, horizon: string): THREE.Mesh {
  const c = document.createElement("canvas");
  c.width = 16; c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(0.40, top);
  grad.addColorStop(0.505, horizon);
  grad.addColorStop(1, horizon);
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(42, 32, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  mesh.renderOrder = -10;
  return mesh;
}

/** 雲の絵(丸い塊の重なり)。スプライトに貼る */
export function cloudTexture(seed = 3): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 46; i++) {
    const x = 34 + hash2(i, seed) * 188;
    const y = 52 + (hash2(i, seed + 9) - 0.5) * 44 - Math.sin((x / 256) * Math.PI) * 16;
    const r = 15 + hash2(i, seed + 4) * 30;
    const grad = g.createRadialGradient(x, y - r * 0.25, r * 0.1, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.7, "rgba(240,246,252,0.28)");
    grad.addColorStop(1, "rgba(235,242,250,0)");
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** デカールの絵(星・飛沫・垂れ)。透明な背景に描く */
export function decalTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const cx = 256, cy = 246;
  // 飛沫
  for (let i = 0; i < 130; i++) {
    const a = hash2(i, 301) * Math.PI * 2;
    const r = 90 + Math.pow(hash2(i, 302), 1.6) * 150;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.92;
    const s = 2 + hash2(i, 303) * 9 * (1 - r / 280);
    g.fillStyle = i % 5 === 0 ? "rgba(38,160,170,0.85)" : "rgba(232,84,60,0.88)";
    g.beginPath(); g.arc(x, y, Math.max(1, s), 0, Math.PI * 2); g.fill();
  }
  // 円の輪
  g.strokeStyle = "rgba(38,160,170,0.92)";
  g.lineWidth = 17;
  g.beginPath(); g.arc(cx, cy, 128, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(245,240,230,0.9)";
  g.lineWidth = 5;
  g.beginPath(); g.arc(cx, cy, 104, 0, Math.PI * 2); g.stroke();
  // 星
  g.fillStyle = "rgba(240,178,44,0.96)";
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 92 : 40;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(40,36,34,0.85)";
  g.lineWidth = 6;
  g.stroke();
  // 垂れ
  for (let i = 0; i < 7; i++) {
    const x = cx - 90 + i * 30 + hash2(i, 304) * 12;
    const len = 46 + hash2(i, 305) * 90;
    g.strokeStyle = i % 2 ? "rgba(232,84,60,0.8)" : "rgba(38,160,170,0.8)";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath(); g.moveTo(x, cy + 118); g.lineTo(x, cy + 118 + len); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** 煉瓦の絵 */
export function brickTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8d8578";
  g.fillRect(0, 0, 512, 512);
  const bh = 42, bw = 118;
  for (let row = 0; row * bh < 512; row++) {
    const off = row % 2 ? -bw / 2 : 0;
    for (let col = -1; col * bw < 512 + bw; col++) {
      const x = col * bw + off, y = row * bh;
      const hue = 12 + hash2(col, row) * 14;
      const li = 30 + hash2(col + 9, row) * 14;
      g.fillStyle = `hsl(${hue} 38% ${li}%)`;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      g.fillStyle = "rgba(255,235,210,0.13)";
      g.fillRect(x + 3, y + 3, bw - 6, 5);
      g.fillStyle = "rgba(30,18,12,0.22)";
      g.fillRect(x + 3, y + bh - 9, bw - 6, 6);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = hash2(i, col * 7 + row) > 0.5 ? "rgba(0,0,0,0.12)" : "rgba(255,240,220,0.10)";
        g.fillRect(x + 5 + hash2(i, col + row * 3) * (bw - 12), y + 5 + hash2(i, row + col) * (bh - 12), 2.4, 2.4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** 木箱の板の絵 */
export function plankTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    g.fillStyle = `hsl(${30 + hash2(row, 401) * 8} 36% ${34 + hash2(row, 402) * 9}%)`;
    g.fillRect(0, y, 256, 64);
    for (let i = 0; i < 22; i++) {
      g.strokeStyle = `rgba(70,45,22,${0.14 + hash2(i, row) * 0.2})`;
      g.lineWidth = 1.4;
      const yy = y + 5 + hash2(i, row + 9) * 54;
      g.beginPath();
      g.moveTo(0, yy);
      g.bezierCurveTo(80, yy + (hash2(i, row + 3) - 0.5) * 7, 170, yy + (hash2(i, row + 5) - 0.5) * 7, 256, yy);
      g.stroke();
    }
    g.fillStyle = "rgba(35,22,12,0.85)";
    g.fillRect(0, y + 61, 256, 3);
  }
  g.strokeStyle = "rgba(52,34,18,0.9)";
  g.lineWidth = 15;
  g.strokeRect(7, 7, 242, 242);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// 木と岩の形は共通部品(src/kit/nature.ts)
export { pineGeometries, rockGeometry };
