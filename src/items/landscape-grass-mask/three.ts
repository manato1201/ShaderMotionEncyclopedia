// 草原の草マスク(Three.js)
// GLSL は shaders/landscape-grass-mask.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uTime を進めると動き、uOn を 0 にすると比較用の「効果なし」になる。光と霧の uniform はデモの舞台と共有する(bind)。
import * as THREE from "three";
import source from "../../../shaders/landscape-grass-mask.glsl?raw";
import { splitStages } from "../../kit/glsl";
import { pineGeometries, rockGeometry } from "../../kit/nature";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 6;

export function createLandscapeGrassMaskMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uMaskThr: { value: 0.5 },
      uWind: { value: 0.6 },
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
    const half = 0.026 * Math.pow(1 - y, 0.75);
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

/** 地面側のマテリアル。葉と同じ湿り気・道のマスクで色を決める */
export function createGroundMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOn: { value: 1 },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
    vertexShader: `
      varying vec3 vWorld; varying vec3 vNormal; varying float vDepth;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 view = viewMatrix * world;
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform float uOn;
      uniform vec3 uLightDir; uniform vec3 uLightColor;
      uniform vec3 uSkyColor; uniform vec3 uGroundColor;
      uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
      varying vec3 vWorld; varying vec3 vNormal; varying float vDepth;
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 345.45));
        p += dot(p, p + 34.345);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
                   mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(11.7, 5.3); a *= 0.5; }
        return v;
      }
      void main() {
        vec3 n = normalize(vNormal);
        float moist = smoothstep(0.40, 0.70, fbm(vWorld.xz * 0.40 + 19.0));
        vec3 dry = mix(vec3(0.16, 0.17, 0.05), vec3(0.24, 0.22, 0.08), fbm(vWorld.xz * 0.8 + 3.0));
        vec3 lush = mix(vec3(0.02, 0.09, 0.025), vec3(0.045, 0.15, 0.035), fbm(vWorld.xz * 1.2 + 8.0));
        vec3 albedo = mix(dry, lush, moist);
        albedo *= 0.85 + 0.3 * vnoise(vWorld.xz * 18.0);
        float pd = abs(vWorld.z - (vWorld.x * 0.42 - 0.4));
        float path = (1.0 - smoothstep(0.42, 0.62, pd)) * uOn;
        albedo = mix(albedo, vec3(0.27, 0.20, 0.12) * (0.85 + 0.3 * hash21(floor(vWorld.xz * 28.0))), path);
        vec3 offCol = mix(vec3(0.05, 0.13, 0.035), vec3(0.08, 0.18, 0.045), fbm(vWorld.xz * 0.9));
        albedo = mix(offCol, albedo, uOn);
        float ndl = max(dot(n, uLightDir), 0.0);
        vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
        vec3 col = albedo * (uLightColor * ndl * 0.62 + amb * 0.85);
        float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
        gl_FragColor = vec4(mix(col, uFogColor, f * f), 1.0);
      }`,
  });
}

// 木と岩の形は共通部品(src/kit/nature.ts)
export { pineGeometries, rockGeometry };
