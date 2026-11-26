/* 仕上げ(自作のポストエフェクト)。舞台を HDR(線形)の描画先に描き、ここで
   ボケ → ブルーム → 露出 → トーンマッピング → 色調 → 色収差 → 選択の輪郭線 → 周辺減光 → グレイン → sRGB の順に仕上げる。
   画面を最大 2 枚の窓(pane)に分けて描けるようにし、窓の外は透明にする(角丸もここで抜く)。
   選択の輪郭線: 主役の物だけを白で描いた「選択の型」(maskRT)の縁を、DCC の選択のような色で縁取る。 */
import * as THREE from "three";
import { STAGE } from "./theme";

export type Tone = "none" | "warm" | "cool" | "faded" | "mono";
export const TONES: { id: Tone; label: string }[] = [
  { id: "none", label: "なし" },
  { id: "warm", label: "暖かく" },
  { id: "cool", label: "冷たく" },
  { id: "faded", label: "色あせ" },
  { id: "mono", label: "白黒" },
];
const TONE_PARAMS: Record<Tone, { tint: [number, number, number]; sat: number; contrast: number; lift: number }> = {
  none: { tint: [1, 1, 1], sat: 1, contrast: 1, lift: 0 },
  warm: { tint: [1.07, 1.0, 0.88], sat: 1.06, contrast: 1.02, lift: 0.0 },
  cool: { tint: [0.88, 0.99, 1.1], sat: 0.95, contrast: 1.02, lift: 0.0 },
  faded: { tint: [1.03, 1.0, 0.95], sat: 0.72, contrast: 0.86, lift: 0.06 },
  mono: { tint: [1, 1, 1], sat: 0, contrast: 1.1, lift: 0.0 },
};

export type Finish = {
  exposure: number; // EV
  bloom: number; // 0..
  grain: number; // 0..
  vignette: number; // 0..1
  ca: number; // 色収差(画面幅に対する割合)
  tone: Tone;
  bokeh: number; // 0..1
};

/** 窓。rect は描画先の画素(左下が原点)。dof = ボケを掛けるか */
export type Pane = { x: number; y: number; w: number; h: number; dof: boolean };

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const BRIGHT = /* glsl */ `
uniform sampler2D tColor;
uniform vec2 uTexel;
uniform float uThreshold;
varying vec2 vUv;
vec3 tap(vec2 o) { return texture2D(tColor, vUv + o * uTexel).rgb; }
void main() {
  // 4 点の平均で半分の解像度へ(ちらつきを抑える)
  vec3 c = 0.25 * (tap(vec2(-0.5, -0.5)) + tap(vec2(0.5, -0.5)) + tap(vec2(-0.5, 0.5)) + tap(vec2(0.5, 0.5)));
  c = clamp(c, 0.0, 64.0);
  float l = max(c.r, max(c.g, c.b));
  float k = max(l - uThreshold, 0.0);
  k = k * k / (k + 0.6);              // 柔らかい膝
  gl_FragColor = vec4(c * (k / max(l, 1e-4)), 1.0);
}
`;

const BLUR = /* glsl */ `
uniform sampler2D tColor;
uniform vec2 uDir;   // 1 画素ぶんの方向
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tColor, vUv).rgb * 0.227027;
  c += texture2D(tColor, vUv + uDir * 1.3846154).rgb * 0.3162162;
  c += texture2D(tColor, vUv - uDir * 1.3846154).rgb * 0.3162162;
  c += texture2D(tColor, vUv + uDir * 3.2307692).rgb * 0.0702703;
  c += texture2D(tColor, vUv - uDir * 3.2307692).rgb * 0.0702703;
  gl_FragColor = vec4(c, 1.0);
}
`;

const COMPOSITE = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tBloom;
uniform sampler2D tMask;
uniform vec2 uRes;
uniform vec4 uPane0;
uniform vec4 uPane1;
uniform float uPaneCount;
uniform vec2 uPaneDof;
uniform float uRadius;
uniform float uExposure;
uniform float uBloom;
uniform float uGrain;
uniform float uVignette;
uniform float uCA;
uniform float uBokeh;
uniform float uFocus;
uniform float uNear;
uniform float uFar;
uniform float uFrame;
uniform vec3 uTint;
uniform float uSat;
uniform float uContrast;
uniform float uLift;
uniform vec3 uOutlineColor;   // 選択の輪郭線の色(表示の色)
uniform float uOutlinePx;     // 輪郭線の太さ(画素)
varying vec2 vUv;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float linDepth(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  float z = d * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}
vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
vec3 toSRGB(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 frag = vUv * uRes;
  // どの窓の中か
  vec4 pane = uPane0;
  float dof = uPaneDof.x;
  if (uPaneCount > 1.5 && frag.x >= uPane1.x && frag.y >= uPane1.y && frag.x <= uPane1.x + uPane1.z && frag.y <= uPane1.y + uPane1.w) {
    pane = uPane1;
    dof = uPaneDof.y;
  }
  vec2 half_ = pane.zw * 0.5;
  float sd = sdRoundBox(frag - (pane.xy + half_), half_, uRadius);
  float mask = clamp(0.5 - sd, 0.0, 1.0);
  if (mask <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec2 pMin = (pane.xy + 1.0) / uRes;
  vec2 pMax = (pane.xy + pane.zw - 1.0) / uRes;
  vec2 local = (frag - pane.xy) / pane.zw;     // 窓の中の 0..1

  // ボケ(焦点からの距離に応じた円形の平均)
  vec3 col;
  float coc = 0.0;
  if (dof > 0.5 && uBokeh > 0.001) {
    float z = linDepth(vUv);
    coc = clamp(abs(z - uFocus) / max(z, 1e-3) * uBokeh * 26.0, 0.0, 12.0 * uBokeh + 0.5);
  }
  if (coc > 0.6) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 24; i++) {
      float fi = float(i) + 0.5;
      float r = sqrt(fi / 24.0) * coc;
      float a = fi * 2.39996323;
      vec2 o = vec2(cos(a), sin(a)) * r / uRes;
      acc += textureLod(tColor, clamp(vUv + o, pMin, pMax), 0.0).rgb;
    }
    col = acc / 24.0;
  } else {
    col = texture2D(tColor, vUv).rgb;
  }
  // 色収差(窓の中心から外へ、赤と青をずらす)
  if (uCA > 0.0) {
    vec2 dir = (local - 0.5) * uCA * pane.z / uRes.x;
    col.r = mix(col.r, texture2D(tColor, clamp(vUv + dir, pMin, pMax)).r, 0.9);
    col.b = mix(col.b, texture2D(tColor, clamp(vUv - dir, pMin, pMax)).b, 0.9);
  }
  col = max(col, vec3(0.0));
  col += texture2D(tBloom, vUv).rgb * uBloom;
  col *= exp2(uExposure);
  col = aces(col);
  // 色調
  col *= uTint;
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, uSat);
  vec3 s = toSRGB(col);
  s = (s - 0.5) * uContrast + 0.5;
  s = mix(vec3(uLift), vec3(1.0), clamp(s, 0.0, 1.0));
  // 選択の輪郭線: 選択の型の外側の縁(周りの 8 点に型があって、自分は型の外)
  if (uOutlinePx > 0.0) {
    float c0 = texture2D(tMask, vUv).r;
    float m = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.78539816;
      vec2 o = vec2(cos(a), sin(a)) * uOutlinePx / uRes;
      m = max(m, texture2D(tMask, clamp(vUv + o, pMin, pMax)).r);
    }
    float edge = clamp(m - c0, 0.0, 1.0);
    s = mix(s, uOutlineColor, edge * 0.95);
  }
  // 周辺減光(窓ごと、縦横比を考える)
  vec2 q = (local - 0.5) * vec2(pane.z / pane.w, 1.0);
  float v = smoothstep(0.95, 0.25, length(q) * 1.05);
  s *= mix(1.0, v, uVignette);
  // グレイン(コマ番号で決まる。中間調に多く)
  float g = hash(frag + vec2(uFrame * 37.0, uFrame * 11.0)) - 0.5;
  float ml = dot(s, vec3(0.333));
  s += g * uGrain * (0.35 + 0.65 * (1.0 - abs(ml * 2.0 - 1.0)));
  // ディザ(帯を消す)
  s += (hash(frag.yx + 3.7) - 0.5) / 255.0;
  s = clamp(s, 0.0, 1.0);
  gl_FragColor = vec4(s * mask, mask);
}
`;

/** 表示の色(sRGB の 16 進)を、表示の値のまま vec3 に(輪郭線は sRGB の後で混ぜるので変換しない) */
function srgbVec(hex: string): THREE.Vector3 {
  const c = new THREE.Color();
  c.setStyle(hex, THREE.NoColorSpace);
  return new THREE.Vector3(c.r, c.g, c.b);
}

function fsMaterial(frag: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });
}

export class Post {
  readonly sceneRT: THREE.WebGLRenderTarget;
  /** 選択の型(主役の物だけを白で描く) */
  readonly maskRT: THREE.WebGLRenderTarget;
  private readonly brightRT: THREE.WebGLRenderTarget;
  private readonly blurA: THREE.WebGLRenderTarget;
  private readonly blurB: THREE.WebGLRenderTarget;
  private readonly quad: THREE.Mesh;
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly qscene = new THREE.Scene();
  private readonly mBright: THREE.ShaderMaterial;
  private readonly mBlur: THREE.ShaderMaterial;
  private readonly mComp: THREE.ShaderMaterial;
  private w = 1;
  private h = 1;

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    const depth = new THREE.DepthTexture(1, 1);
    depth.type = THREE.UnsignedIntType;
    this.sceneRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: 4,
      depthTexture: depth,
    });
    this.maskRT = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
    const opt = { type: THREE.HalfFloatType, depthBuffer: false } as const;
    this.brightRT = new THREE.WebGLRenderTarget(1, 1, opt);
    this.blurA = new THREE.WebGLRenderTarget(1, 1, opt);
    this.blurB = new THREE.WebGLRenderTarget(1, 1, opt);
    this.mBright = fsMaterial(BRIGHT, {
      tColor: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1.0 },
    });
    this.mBlur = fsMaterial(BLUR, { tColor: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.mComp = fsMaterial(COMPOSITE, {
      tColor: { value: null }, tDepth: { value: null }, tBloom: { value: null }, tMask: { value: null },
      uRes: { value: new THREE.Vector2() },
      uPane0: { value: new THREE.Vector4() }, uPane1: { value: new THREE.Vector4() },
      uPaneCount: { value: 1 }, uPaneDof: { value: new THREE.Vector2() }, uRadius: { value: 10 },
      uExposure: { value: 0 }, uBloom: { value: 1 }, uGrain: { value: 0 }, uVignette: { value: 0 },
      uCA: { value: 0 }, uBokeh: { value: 0 }, uFocus: { value: 5 }, uNear: { value: 0.1 }, uFar: { value: 100 },
      uFrame: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uSat: { value: 1 },
      uContrast: { value: 1 }, uLift: { value: 0 },
      uOutlineColor: { value: srgbVec(STAGE.outline) }, uOutlinePx: { value: 0 },
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mComp);
    this.quad.frustumCulled = false;
    this.qscene.add(this.quad);
  }

  /** 描画先の大きさ(画素) */
  setSize(w: number, h: number): void {
    w = Math.max(2, Math.floor(w));
    h = Math.max(2, Math.floor(h));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.sceneRT.setSize(w, h);
    this.maskRT.setSize(w, h);
    this.brightRT.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1));
    this.blurA.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
    this.blurB.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
  }

  get size(): { w: number; h: number } {
    return { w: this.w, h: this.h };
  }

  private pass(m: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null): void {
    this.quad.material = m;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.qscene, this.cam);
  }

  /** 仕上げて画面へ。panes は最大 2 枚。cam はボケの焦点計算に使う撮影カメラ。outlinePx = 選択の輪郭線の太さ(0 で消す) */
  render(f: Finish, panes: Pane[], cam: { near: number; far: number; focus: number }, frame: number, radiusPx: number, outlinePx = 0): void {
    const r = this.renderer;
    const prevAutoClear = r.autoClear;
    r.autoClear = true;
    // ブルーム(明るい所だけを抜いて 2 回ぼかす)
    if (f.bloom > 0.001) {
      this.mBright.uniforms.tColor!.value = this.sceneRT.texture;
      (this.mBright.uniforms.uTexel!.value as THREE.Vector2).set(1 / this.w, 1 / this.h);
      this.pass(this.mBright, this.brightRT);
      let src: THREE.WebGLRenderTarget = this.brightRT;
      for (let i = 0; i < 2; i++) {
        const s = 1 + i * 1.5;
        this.mBlur.uniforms.tColor!.value = src.texture;
        (this.mBlur.uniforms.uDir!.value as THREE.Vector2).set(s / this.blurA.width, 0);
        this.pass(this.mBlur, this.blurA);
        this.mBlur.uniforms.tColor!.value = this.blurA.texture;
        (this.mBlur.uniforms.uDir!.value as THREE.Vector2).set(0, s / this.blurA.height);
        this.pass(this.mBlur, this.blurB);
        src = this.blurB;
      }
    }
    const u = this.mComp.uniforms as Record<string, THREE.IUniform>;
    u.tColor!.value = this.sceneRT.texture;
    u.tDepth!.value = this.sceneRT.depthTexture;
    u.tBloom!.value = this.blurB.texture;
    u.tMask!.value = this.maskRT.texture;
    (u.uRes!.value as THREE.Vector2).set(this.w, this.h);
    const p0: Pane = panes[0] ?? { x: 0, y: 0, w: this.w, h: this.h, dof: true };
    const p1 = panes[1] ?? p0;
    (u.uPane0!.value as THREE.Vector4).set(p0.x, p0.y, p0.w, p0.h);
    (u.uPane1!.value as THREE.Vector4).set(p1.x, p1.y, p1.w, p1.h);
    u.uPaneCount!.value = panes.length;
    (u.uPaneDof!.value as THREE.Vector2).set(p0.dof ? 1 : 0, p1.dof ? 1 : 0);
    u.uRadius!.value = radiusPx;
    u.uOutlinePx!.value = outlinePx;
    u.uExposure!.value = f.exposure;
    u.uBloom!.value = f.bloom;
    u.uGrain!.value = f.grain;
    u.uVignette!.value = f.vignette;
    u.uCA!.value = f.ca;
    u.uBokeh!.value = f.bokeh;
    u.uFocus!.value = cam.focus;
    u.uNear!.value = cam.near;
    u.uFar!.value = cam.far;
    u.uFrame!.value = frame;
    const tp = TONE_PARAMS[f.tone] ?? TONE_PARAMS.none;
    (u.uTint!.value as THREE.Vector3).set(...tp.tint);
    u.uSat!.value = tp.sat;
    u.uContrast!.value = tp.contrast;
    u.uLift!.value = tp.lift;
    r.setClearColor(0x000000, 0);
    this.pass(this.mComp, null);
    r.autoClear = prevAutoClear;
  }

  dispose(): void {
    this.sceneRT.depthTexture?.dispose();
    this.sceneRT.dispose();
    this.maskRT.dispose();
    this.brightRT.dispose();
    this.blurA.dispose();
    this.blurB.dispose();
    this.quad.geometry.dispose();
    this.mBright.dispose();
    this.mBlur.dispose();
    this.mComp.dispose();
  }
}
