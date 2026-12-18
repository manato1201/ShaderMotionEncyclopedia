// ジオメトリ草(葉の板)(Three.js)
// GLSL は shaders/grass-geometry-blades.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uTime を進めると動き、uOn を 0 にすると比較用の「効果なし」になる。光と霧の uniform はデモの舞台と共有する(bind)。
import * as THREE from "three";
import source from "../../../shaders/grass-geometry-blades.glsl?raw";
import { splitStages } from "../../kit/glsl";
import { pineGeometries, rockGeometry } from "../../kit/nature";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 6;

export function createGrassGeometryBladesMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uBend: { value: 0.7 },
      uHeight: { value: 1.0 },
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

/** 草の葉 1 枚(幅 0.05、高さ 1 の割合)。3 段に分けて曲げられる */
export function bladeGeometry(): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const segs = 3;
  for (let i = 0; i < segs; i++) {
    const y = i / segs;
    const half = 0.027 * Math.pow(1 - y, 0.75);
    pos.push(-half, y, 0, half, y, 0);
  }
  pos.push(0, 1, 0);
  for (let i = 0; i < segs - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const last = (segs - 1) * 2;
  idx.push(last, last + 1, segs * 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 2 ? 1 : 0)), 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((segs * 2 + 1) * 2).fill(0), 2));
  geo.setIndex(idx);
  return geo;
}

/** 地面に描く草の絵(真上から見た葉の筆跡)。off の「平らな絵」と、根元の色合わせに使う */
export function grassGroundTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2e4a22";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = hash2(i, 201) * 512, y = hash2(i, 202) * 512;
    const a = hash2(i, 203) * Math.PI * 2;
    const len = 5 + hash2(i, 204) * 11;
    const hue = 95 + hash2(i, 205) * 35;
    const li = 18 + hash2(i, 206) * 26;
    g.strokeStyle = `hsl(${hue} 45% ${li}%)`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 - 2, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 8;
  return tex;
}

// 木と岩の形は共通部品(src/kit/nature.ts)
export { pineGeometries, rockGeometry };
