// ピント送り(Three.js)
// 焦点の距離 zf を時間で動かし、手前の物から奥の物へピントを移す。ボケの大きさ(錯乱円)は薄いレンズの式で
//   c = A · f · |z − zf| / (z · (zf − f)) ≈ A · f · |1/zf − 1/z|      (f ≪ zf のとき)
// つまり「1/距離 の差」に比例する。ここでは A · f と画面の大きさをまとめて blur(画素 · m、画面の高さ 800px のとき)とする。
// 撮影カメラで描くときだけ、場面をもう一度 描画先(色+深度)へ描き、その絵を深度で決まる半径でぼかして画面全体に重ねる。
import * as THREE from "three";

export type RackFocus = {
  /** ボケの強さ(画素 · m。画面の高さ 800px のとき) */
  blur: number;
  /** ボケの半径の上限(画素。画面の高さ 800px のとき) */
  maxRadius: number;
};

/** 錯乱円の半径(画素)。z・zf はカメラからの奥行き */
export function cocPixels(
  z: number,
  zf: number,
  f: RackFocus,
  heightPx = 800,
): number {
  const k = heightPx / 800;
  return Math.min(f.blur * Math.abs(1 / zf - 1 / z), f.maxRadius) * k;
}

const smooth = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};
/** 8 秒のループの焦点の進み具合(0 = 手前、1 = 奥): 1.5s 待つ → 1.5s で奥へ → 2.5s 待つ → 1.5s で手前へ → 1s 待つ */
export function focusProgress(t: number): number {
  const x = ((t % 8) + 8) % 8;
  return x < 4 ? smooth((x - 1.5) / 1.5) : 1 - smooth((x - 5.5) / 1.5);
}

/** カメラの向きに沿った奥行き(深度バッファと同じ測り方) */
export function viewDepth(camera: THREE.Camera, p: THREE.Vector3): number {
  const fwd = camera.getWorldDirection(new THREE.Vector3());
  return p.clone().sub(camera.getWorldPosition(new THREE.Vector3())).dot(fwd);
}

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform float uNear;
uniform float uFar;
uniform float uFocus;
uniform float uBlur;
uniform float uMaxR;
uniform float uShow;
varying vec2 vUv;
float linZ(vec2 uv) {
  float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}
float coc(float z) { return min(uBlur * abs(1.0 / uFocus - 1.0 / z), uMaxR) * uRes.y / 800.0; }
void main() {
  if (uShow < 0.5) discard;
  float zc = linZ(vUv);
  float cc = coc(zc);
  float R = uMaxR * uRes.y / 800.0;
  vec3 acc = texture2D(tColor, vUv).rgb;
  float wsum = 1.0;
  for (int i = 0; i < 48; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / 48.0) * R;
    float a = fi * 2.39996323;                              // 黄金角で円の中に散らす
    vec2 uv = clamp(vUv + vec2(cos(a), sin(a)) * r / uRes, vec2(0.0), vec2(1.0));
    float zs = linZ(uv);
    float cs = coc(zs);
    // 手前の物は自分のボケの大きさで広がる。奥の物は、こちらもぼけている分だけしか混ぜない(ピントの合った物に奥がにじまない)
    float spread = zs < zc ? cs : min(cs, cc);
    float w = clamp(spread - r + 1.0, 0.0, 1.0);
    acc += texture2D(tColor, uv).rgb * w;
    wsum += w;
  }
  gl_FragColor = vec4(acc / wsum, 1.0);
}`;

/**
 * ピント送りの仕上げの板。shotCamera で描くときだけ、場面を描画先へ描き直してぼかした絵を重ねる。
 * set(a, b, u, on): 焦点を「点 a の奥行き」から「点 b の奥行き」へ u で補間する。奥行きは描く瞬間のカメラで測る。
 */
export function createFocusPass(
  shotCamera: THREE.PerspectiveCamera,
  f: RackFocus,
) {
  const depthTexture = new THREE.DepthTexture(1, 1);
  const rt = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    depthTexture,
    generateMipmaps: false,
  });
  const uniforms = {
    tColor: { value: rt.texture },
    tDepth: { value: depthTexture },
    uRes: { value: new THREE.Vector2(1, 1) },
    uNear: { value: 0.1 },
    uFar: { value: 100 },
    uFocus: { value: 5 },
    uBlur: { value: f.blur },
    uMaxR: { value: f.maxRadius },
    uShow: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms,
    transparent: true, // 半透明の物よりも後に描くため
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  const state = {
    a: new THREE.Vector3(),
    b: new THREE.Vector3(),
    u: 0,
    on: false,
  };
  const vp = new THREE.Vector4();

  mesh.onBeforeRender = (renderer, scene, camera) => {
    uniforms.uShow.value = 0;
    if (!state.on || camera !== shotCamera) return;
    renderer.getCurrentViewport(vp);
    const w = Math.max(1, Math.round(vp.z)),
      h = Math.max(1, Math.round(vp.w));
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    // 場面をもう一度描く(この板は隠す。影は外側の描画で作った物を使う)
    const prev = renderer.getRenderTarget();
    const auto = renderer.shadowMap.autoUpdate;
    mesh.visible = false;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(prev);
    renderer.shadowMap.autoUpdate = auto;
    mesh.visible = true;
    const za = viewDepth(shotCamera, state.a),
      zb = viewDepth(shotCamera, state.b);
    uniforms.uFocus.value = Math.max(
      0.05,
      THREE.MathUtils.lerp(za, zb, state.u),
    );
    uniforms.uNear.value = shotCamera.near;
    uniforms.uFar.value = shotCamera.far;
    uniforms.uRes.value.set(w, h);
    uniforms.uShow.value = 1;
  };
  return {
    mesh,
    set(a: THREE.Vector3, b: THREE.Vector3, u: number, on: boolean) {
      state.a.copy(a);
      state.b.copy(b);
      state.u = u;
      state.on = on;
    },
    dispose() {
      rt.dispose();
      depthTexture.dispose();
    },
  };
}
