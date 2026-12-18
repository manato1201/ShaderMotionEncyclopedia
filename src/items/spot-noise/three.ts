// 斑点模様のスポットノイズ(Three.js)
// 陶器の花瓶に、核(スポット)の形をランダムに散らした斑点模様を焼き付ける。
// 核の形・向き・密度が模様の性格を決め、重なりで自然なばらつきになる。
// off は模様のない均一な釉薬。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 8;
export const SPOT_DENSITY = 26; // 核の密度(格子 1 辺あたり)

const VERT = /* glsl */ `
varying vec3 vP;
varying vec3 vN;
varying vec3 vW;
void main() {
  vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform float uOn;
varying vec3 vP;
varying vec3 vN;
varying vec3 vW;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
// 円筒に巻いた座標で核を散らす(継ぎ目なし)
float spots(vec2 uv) {
  float acc = 0.0;
  vec2 grid = vec2(26.0, 15.0);
  vec2 cell = floor(uv * grid);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j));
      vec2 wrapped = vec2(mod(c.x, grid.x), c.y);
      float h1 = hash(wrapped);
      float h2 = hash(wrapped + 19.7);
      float h3 = hash(wrapped + 47.3);
      if (h3 < 0.32) continue; // 核のないセル
      vec2 center = (c + vec2(0.2 + 0.6 * h1, 0.2 + 0.6 * h2)) / grid;
      vec2 d = uv - center;
      d.x *= 1.73; // 円周と高さの比を補正
      float ang = h1 * 6.2831853;
      mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
      vec2 q = rot * d;
      // 核の形: 葉っぱ状の楕円(先が尖る)
      float leaf = length(vec2(q.x * (1.0 + max(q.y, 0.0) * 14.0), q.y * 0.55));
      float r = 0.016 + h2 * 0.014;
      acc = max(acc, smoothstep(r, r * 0.55, leaf));
    }
  }
  return acc;
}
void main() {
  float ang = atan(vP.z, vP.x);
  vec2 uv = vec2(ang / 6.2831853 + 0.5, vP.y * 0.62 + 0.5);
  float s = uOn > 0.5 ? spots(uv) : 0.0;
  vec3 glaze = vec3(0.88, 0.84, 0.76);
  vec3 ink = vec3(0.10, 0.28, 0.38);
  vec3 base = mix(glaze, ink, s);
  vec3 N = normalize(vN);
  vec3 L = normalize(vec3(-0.45, 0.8, 0.55));
  vec3 V = normalize(cameraPosition - vW);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 48.0) * 0.5;
  vec3 col = base * (0.32 + 0.85 * diff) + spec;
  gl_FragColor = vec4(col, 1.0);
}`;

export function createSpotVase() {
  const group = new THREE.Group();
  const uniforms = { uOn: { value: 1 } };
  const profile: [number, number][] = [
    [0.001, 0], [0.42, 0], [0.55, 0.12], [0.68, 0.55], [0.66, 1.0],
    [0.48, 1.42], [0.3, 1.62], [0.3, 1.85], [0.38, 1.95], [0.4, 2.02],
  ];
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 72),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }),
  );
  vase.castShadow = true;
  group.add(vase);

  // 枝もの
  const branchMat = new THREE.MeshStandardMaterial({ color: "#4a3826", roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#3a6b4a", roughness: 0.9, flatShading: true });
  for (const tilt of [-0.35, 0.05, 0.4]) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 1.5, 10), branchMat);
    branch.position.set(Math.sin(tilt) * 0.7, 2.55, 0);
    branch.rotation.z = -tilt;
    group.add(branch);
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), leafMat);
      leaf.position.set(
        Math.sin(tilt) * (0.9 + i * 0.22) + (i % 2 ? 0.14 : -0.14),
        2.75 + i * 0.24, (i % 2 ? 0.08 : -0.08),
      );
      leaf.scale.set(1, 0.55, 1);
      group.add(leaf);
    }
  }
  // 小さい湯呑み(同じ模様)
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.17, 0.34, 48),
    vase.material as THREE.Material,
  );
  cup.position.set(1.05, 0.17, 0.55);
  cup.castShadow = true;
  group.add(cup);

  return {
    group,
    update(t: number, on: boolean) {
      uniforms.uOn.value = on ? 1 : 0;
      group.rotation.y = Math.sin(phase(t, LOOP) * TAU) * 0.55;
    },
  };
}
