// マットキャップ(Three.js)
// GLSL は shaders/matcap-lookup.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 球の絵は画像を読み込まず、ここで計算して作る(makeMatcapTexture)。光 2 つ・縁の光・鏡面・天井の四角い映り込みを焼き込む。
import * as THREE from "three";
import source from "../../../shaders/matcap-lookup.glsl?raw";
import { splitStages } from "../../kit/glsl";

const norm = (x: number, y: number, z: number): [number, number, number] => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
const dot = (a: number[], b: number[]) =>
  a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** 球の絵の 1 点の色(sRGB 0..1)。x, y は -1..1(球の外は縁の色) */
export function matcapColor(x: number, y: number): [number, number, number] {
  const r = Math.hypot(x, y);
  if (r > 1) {
    x /= r;
    y /= r;
  }
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  const n = [x, y, z];
  const key = norm(-0.45, 0.65, 0.62); // 左上の主光
  const fill = norm(0.75, -0.35, 0.45); // 右下の補助光(青紫)
  const half = norm(key[0], key[1], key[2] + 1);
  const d1 = Math.max(dot(n, key), 0);
  const d2 = Math.max(dot(n, fill), 0);
  const spec = Math.pow(Math.max(dot(n, half), 0), 90);
  const rim = Math.pow(1 - z, 3);
  const box =
    0.3 * sstep(0.52, 0.64, y) * (1 - sstep(0.22, 0.36, Math.abs(x))) * z; // 天井の四角い映り込み
  const base = [0.2, 0.18, 0.26];
  const fillC = [0.45, 0.38, 0.85];
  const rimC = [0.62, 0.55, 1.0];
  return [0, 1, 2].map((i) =>
    Math.min(
      1,
      base[i]! * (0.25 + 1.6 * d1) +
        fillC[i]! * d2 * 0.35 +
        rimC[i]! * rim * 0.9 +
        spec * 1.1 +
        box,
    ),
  ) as [number, number, number];
}

/** 球の絵(size × size、sRGB)。行 0 が下(v = 0)なので、法線の y が上向きの所が絵の上になる */
export function makeMatcapTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const c = matcapColor(
        ((i + 0.5) / size) * 2 - 1,
        ((j + 0.5) / size) * 2 - 1,
      );
      const k = (j * size + i) * 4;
      data[k] = Math.round(c[0] * 255);
      data[k + 1] = Math.round(c[1] * 255);
      data[k + 2] = Math.round(c[2] * 255);
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createMatcapMaterial(
  matcap: THREE.Texture,
  base: THREE.ColorRepresentation = "#8d939b",
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uMatcap: { value: matcap },
      uMix: { value: 1 },
      uGain: { value: 1 },
      uViewFix: { value: 1 },
      uMatcapOn: { value: 1 },
      uBaseColor: { value: new THREE.Color(base) },
      // 光と霧(拡散だけのときに使う。舞台に合わせて差し替える)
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
