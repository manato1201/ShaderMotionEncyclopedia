// 折りたたみ(屏風のように畳む)(Three.js)
// 遷移の時刻の決め方は共通: ループ 10s、遷移は 2.0〜4.0s と 7.0〜9.0s の 2.0s ずつ、入れ替えは真ん中の 3.0s / 8.0s。
import * as THREE from "three";

/** ループの長さ(秒)。遷移は 2.0〜4.0s(A→B)と 7.0〜9.0s(B→A)の 2.0s ずつ */
export const LOOP = 10;

export type TransitionState = {
  /** ループ内の時刻 */
  x: number;
  /** 遷移の進行 0..1(遷移の外では 0) */
  p: number;
  /** ease inOutCubic を掛けた進行 */
  pe: number;
  /** 1 = A→B、-1 = B→A、0 = 遷移の外 */
  dir: number;
  /** 今見せる場面が B か(入れ替えは遷移の真ん中) */
  sceneB: boolean;
  /** B の混合比 0..1 */
  mix: number;
  /** 効果の強さの山 sin(πp)(遷移の外では 0) */
  amount: number;
};

const easeInOutCubic = (v: number): number => {
  const c = Math.min(1, Math.max(0, v));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/** 時刻 t の遷移の状態。t だけで決まる */
export function transitionAt(t: number): TransitionState {
  const x = ((t % LOOP) + LOOP) % LOOP;
  let p = 0;
  let dir = 0;
  if (x >= 2 && x < 4) { p = (x - 2) / 2; dir = 1; }
  else if (x >= 7 && x < 9) { p = (x - 7) / 2; dir = -1; }
  const pe = easeInOutCubic(p);
  const sceneB = dir === 1 ? p >= 0.5 : dir === -1 ? p < 0.5 : x >= 4 && x < 7;
  const mix = dir === 1 ? pe : dir === -1 ? 1 - pe : sceneB ? 1 : 0;
  const amount = dir === 0 ? 0 : Math.sin(Math.PI * p);
  return { x, p, pe, dir, sceneB, mix, amount };
}

const PANEL_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`;

// 表は場面 A(青緑の柱の模様)、裏は場面 B(琥珀の台座の模様)。uSwap で表裏を入れ替える
const PANEL_FRAG = /* glsl */ `
uniform float uSwap;
varying vec2 vUv;
varying vec3 vNormalW;
vec3 scenePattern(float scene, vec2 uv) {
  if (scene < 0.5) {
    float col = smoothstep(0.42, 0.5, abs(fract(uv.x * 5.0) - 0.5));
    vec3 base = mix(vec3(0.05, 0.10, 0.11), vec3(0.75, 0.72, 0.66), col);
    float head = smoothstep(0.16, 0.14, length((uv - vec2(0.5, 0.68)) * vec2(1.55, 1.0)));
    float body = smoothstep(0.10, 0.08, abs(uv.x - 0.5)) * smoothstep(0.62, 0.58, uv.y) * step(0.12, uv.y);
    base = mix(base, vec3(0.89, 0.87, 0.84), max(head, body));
    return mix(base, vec3(0.25, 0.85, 0.78), smoothstep(0.03, 0.0, abs(uv.y - 0.10)));
  }
  float ring = smoothstep(0.05, 0.03, abs(length((uv - vec2(0.38, 0.42)) * vec2(1.55, 1.0)) - 0.20));
  vec3 base = mix(vec3(0.11, 0.08, 0.05), vec3(0.16, 0.17, 0.20), step(0.5, fract(uv.x * 3.0)));
  float head = smoothstep(0.16, 0.14, length((uv - vec2(0.62, 0.68)) * vec2(1.55, 1.0)));
  float body = smoothstep(0.10, 0.08, abs(uv.x - 0.62)) * smoothstep(0.62, 0.58, uv.y) * step(0.12, uv.y);
  base = mix(base, vec3(0.89, 0.87, 0.84), max(head, body));
  return mix(base, vec3(1.0, 0.69, 0.34), ring);
}
void main() {
  float scene = gl_FrontFacing ? uSwap : 1.0 - uSwap;
  vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
  vec3 n = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  float ndl = max(dot(n, normalize(vec3(-0.4, 0.7, 0.6))), 0.0);
  vec3 col = scenePattern(scene, uv) * (0.35 + 0.75 * ndl);
  gl_FragColor = vec4(col, 1.0);
}`;

function panelMaterial() {
  const uniforms = { uSwap: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    vertexShader: PANEL_VERT,
    fragmentShader: PANEL_FRAG,
    uniforms,
    side: THREE.DoubleSide,
  });
  return { material, uniforms };
}

/**
 * 屏風折り。6 枚の帯(各幅 0.57)を蝶番の連なりとして配置し、折れ角を最大 72° まで振る。
 * 畳むほど全体の幅が縮んで左へ寄り、右から次の場面が現れる。
 */
export function createFoldPanel() {
  const STRIPS = 6;
  const SW = 3.4 / STRIPS;
  const H = 2.2;
  const group = new THREE.Group();
  const { material, uniforms } = panelMaterial();
  const strips: THREE.Mesh[] = [];
  for (let i = 0; i < STRIPS; i++) {
    const geo = new THREE.PlaneGeometry(SW, H, 1, 1);
    // 帯ごとに uv をずらして、全体で 1 枚の絵になるようにする
    const uv = geo.attributes.uv!;
    for (let j = 0; j < uv.count; j++) uv.setX(j, (i + uv.getX(j)) / STRIPS);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    group.add(mesh);
    strips.push(mesh);
  }
  return {
    group,
    set(p: number, swap: boolean) {
      uniforms.uSwap.value = swap ? 1 : 0;
      const ang = p * (72 * Math.PI / 180);
      // 蝶番の連なり: 帯の向きは交互に +ang / -ang、左端を固定する
      let hx = -1.7;
      let hz = 0;
      for (let i = 0; i < STRIPS; i++) {
        const dir = (i % 2 === 0 ? 1 : -1) * ang;
        const cx = hx + Math.cos(dir) * (SW / 2);
        const cz = hz - Math.sin(dir) * (SW / 2);
        strips[i]!.position.set(cx, 0, cz);
        strips[i]!.rotation.y = dir;
        hx += Math.cos(dir) * SW;
        hz -= Math.sin(dir) * SW;
      }
    },
  };
}
