// フローマップ(Three.js)
// GLSL は shaders/flow-map.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 流れの図(makeFlowTexture)と水面の模様(makeDetailTexture)は画像を読み込まず、ここで計算して作る。
import * as THREE from "three";
import source from "../../../shaders/flow-map.glsl?raw";
import { splitStages } from "../../kit/glsl";

const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** ワールドの (x, z) での流れ(長さ 1 以下)。台座(半径 0.6)の周りを回り、少し外へ広がる。Houdini の VEX も同じ式 */
export function flowAt(x: number, z: number): [number, number] {
  const r = Math.hypot(x, z);
  if (r < 1e-6) return [0, 0];
  const th = Math.atan2(z, x);
  const s = sstep(0.6, 0.95, r) * (1 - sstep(1.8, 2.2, r));
  const out = 0.3 + 0.25 * Math.sin(3 * th);
  let fx = ((-z / r) * 0.9 + (x / r) * out) * s;
  let fz = ((x / r) * 0.9 + (z / r) * out) * s;
  const l = Math.hypot(fx, fz);
  if (l > 1) {
    fx /= l;
    fz /= l;
  }
  return [fx, fz];
}

/** 流れの図(size × size)。半径 R の円い水面の uv に合わせる(uv の x = ワールドの x、uv の y = ワールドの −z) */
export function makeFlowTexture(R: number, size = 64): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size - 0.5) * 2 * R;
      const z = -((j + 0.5) / size - 0.5) * 2 * R;
      const [fx, fz] = flowAt(x, z);
      const k = (j * size + i) * 4;
      data[k] = Math.round((fx * 0.5 + 0.5) * 255);
      data[k + 1] = Math.round((-fz * 0.5 + 0.5) * 255); // uv の y はワールドの −z
      data[k + 2] = 128;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** 繰り返す水面の模様(周期のある値ノイズの fBm)。R = 高さ、GB = 傾き */
export function makeDetailTexture(size = 128): THREE.DataTexture {
  const hash = (i: number, j: number, p: number, o: number) => {
    const a = ((i % p) + p) % p,
      b = ((j % p) + p) % p;
    const s = Math.sin(a * 127.1 + b * 311.7 + o * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise = (x: number, y: number, p: number, o: number) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    const fx = x - i,
      fy = y - j;
    const ux = fx * fx * (3 - 2 * fx),
      uy = fy * fy * (3 - 2 * fy);
    const a = hash(i, j, p, o),
      b = hash(i + 1, j, p, o),
      c = hash(i, j + 1, p, o),
      d = hash(i + 1, j + 1, p, o);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const h = new Float32Array(size * size);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let v = 0,
        amp = 0.5;
      for (let o = 0, p = 4; o < 4; o++, p *= 2) {
        v += amp * noise((i / size) * p, (j / size) * p, p, o);
        amp *= 0.5;
      }
      h[j * size + i] = v / 0.9375;
    }
  }
  const data = new Uint8Array(size * size * 4);
  const at = (i: number, j: number) =>
    h[((j + size) % size) * size + ((i + size) % size)]!;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const gx = (at(i + 1, j) - at(i - 1, j)) * size * 0.08;
      const gy = (at(i, j + 1) - at(i, j - 1)) * size * 0.08;
      const k = (j * size + i) * 4;
      data[k] = Math.round(at(i, j) * 255);
      data[k + 1] = Math.round(Math.min(1, Math.max(0, gx * 0.5 + 0.5)) * 255);
      data[k + 2] = Math.round(Math.min(1, Math.max(0, gy * 0.5 + 0.5)) * 255);
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createFlowMaterial(
  flow: THREE.Texture,
  detail: THREE.Texture,
  loop = 6,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tFlow: { value: flow },
      tDetail: { value: detail },
      uTime: { value: 0 },
      uLoop: { value: loop },
      uCycle: { value: 1.5 },
      uStrength: { value: 0.6 },
      uTiling: { value: 3 },
      uShowFlow: { value: 0 },
      uFlowOn: { value: 1 },
      uDeepColor: { value: new THREE.Color("#0b2a33") },
      uShallowColor: { value: new THREE.Color("#2f8f8a") },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
