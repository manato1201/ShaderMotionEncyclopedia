// フリップブック粒子(Three.js)
// GLSL は shaders/flipbook-particle.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uTime を進めると動き、uOn を 0 にすると比較用の「効果なし」になる。光と霧の uniform はデモの舞台と共有する(bind)。
import * as THREE from "three";
import source from "../../../shaders/flipbook-particle.glsl?raw";
import { splitStages } from "../../kit/glsl";
import { pineGeometries, rockGeometry } from "../../kit/nature";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 6;

export function createFlipbookParticleMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uSpeed: { value: 2.0 },
      uSize: { value: 1.0 },
      uAtlas: { value: null },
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

/** 柔らかい煙の絵(丸い塊の重なり、アルファ付き) */
export function puffTexture(seed = 7): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 52; i++) {
    const a = hash2(i, seed) * Math.PI * 2;
    const r = Math.pow(hash2(i, seed + 1), 1.5) * 62;
    const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.9;
    const rad = 26 + hash2(i, seed + 2) * 48;
    const grad = g.createRadialGradient(x, y, 1, x, y, rad);
    grad.addColorStop(0, "rgba(255,255,255,0.16)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** ビルボード用の板(中心原点、uv 0..1) */
export function billboardGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1);
  return geo;
}

/** フリップブックのアトラス(4×4)。煙が育って薄れる 16 コマを描く */
export function flipbookTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const cell = 256;
  for (let f = 0; f < 16; f++) {
    const age = f / 15;
    const ox = (f % 4) * cell, oy = Math.floor(f / 4) * cell;
    const cx = ox + cell / 2, cy = oy + cell / 2;
    const spread = 26 + age * 78;
    const blobs = 30;
    for (let i = 0; i < blobs; i++) {
      const a = hash2(i, 501 + f * 3) * Math.PI * 2;
      const r = Math.pow(hash2(i, 502 + f), 1.4) * spread;
      const x = cx + Math.cos(a) * r + Math.sin(age * 5 + i) * 9 * age;
      const y = cy + Math.sin(a) * r * 0.88 - age * 16;
      const rad = (20 + age * 46) * (0.6 + hash2(i, 503 + f) * 0.7);
      const alpha = 0.20 * Math.sin(Math.PI * Math.min(1, age * 1.15 + 0.08));
      const grad = g.createRadialGradient(x, y, 1, x, y, rad);
      grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
      grad.addColorStop(0.65, `rgba(255,255,255,${alpha * 0.45})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    // 渦の筋(コマごとに回る)
    g.strokeStyle = `rgba(255,255,255,${0.10 * Math.sin(Math.PI * age)})`;
    g.lineWidth = 7;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.arc(cx, cy, 26 + age * 62 + k * 17, age * 4 + k * 2.1, age * 4 + k * 2.1 + 2.0);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 木と岩の形は共通部品(src/kit/nature.ts)
export { pineGeometries, rockGeometry };
