// ぼかし遷移(焦点が溶けて替わる)(Three.js)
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

/** 場面を描く先(線形の HDR。間を読むので線形補間) */
export function createFeedTarget(width = 512, height = 320): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
}

/**
 * 板が描かれる直前に、別のカメラの絵を描画先へ描く(描画の中の描画)。
 * hide に入れた物はその間だけ隠す。影は外側の描画で作った物を使い回す。
 */
export function attachFeed(
  panel: THREE.Mesh,
  feed: { camera: THREE.Camera; target: THREE.WebGLRenderTarget; hide: THREE.Object3D[] },
): void {
  let busy = false;
  panel.onBeforeRender = (renderer, scene) => {
    if (busy || (scene as THREE.Scene).overrideMaterial) return;
    busy = true;
    const prev = renderer.getRenderTarget();
    const autoShadow = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    const shown = feed.hide.map((o) => o.visible);
    for (const o of feed.hide) o.visible = false;
    renderer.setRenderTarget(feed.target);
    renderer.clear();
    renderer.render(scene, feed.camera);
    feed.hide.forEach((o, i) => (o.visible = shown[i]!));
    renderer.setRenderTarget(prev);
    renderer.shadowMap.autoUpdate = autoShadow;
    busy = false;
  };
}

const FEED_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const BLUR_FRAG = /* glsl */ `
uniform sampler2D tScene;
uniform float uRadius;   // ぼかし半径(画面幅比、最大 0.012)
varying vec2 vUv;
void main() {
  vec2 d = vec2(uRadius, uRadius * 1.6);
  vec3 col = texture2D(tScene, vUv).rgb * 0.25;
  col += texture2D(tScene, vUv + vec2(d.x, 0.0)).rgb * 0.125;
  col += texture2D(tScene, vUv - vec2(d.x, 0.0)).rgb * 0.125;
  col += texture2D(tScene, vUv + vec2(0.0, d.y)).rgb * 0.125;
  col += texture2D(tScene, vUv - vec2(0.0, d.y)).rgb * 0.125;
  col += texture2D(tScene, vUv + d).rgb * 0.0625;
  col += texture2D(tScene, vUv - d).rgb * 0.0625;
  col += texture2D(tScene, vUv + vec2(d.x, -d.y)).rgb * 0.0625;
  col += texture2D(tScene, vUv + vec2(-d.x, d.y)).rgb * 0.0625;
  gl_FragColor = vec4(col, 1.0);
}`;

/** 9 タップのぼかしを掛ける板の素材。画面全体に掛けるなら全画面の板に当てる */
export function createBlurMaterial(target: THREE.WebGLRenderTarget) {
  const uniforms = {
    tScene: { value: target.texture },
    uRadius: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: FEED_VERT,
    fragmentShader: BLUR_FRAG,
    uniforms,
  });
  return {
    material,
    /** amount: ぼけの山 0..1。半径は最大 0.012 */
    set(amount: number) {
      uniforms.uRadius.value = 0.012 * amount;
    },
  };
}
