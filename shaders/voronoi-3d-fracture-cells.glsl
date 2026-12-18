// ボロノイ破砕(石像が割れる)(GLSL)
// 芯の計算: 種点に最も近い領域で切り分けるボロノイセルを破片とし、衝撃で飛び散らせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「セルごとに割れて破片が飛び散る」、on = 0 が「割れずに一体のままになる」。
// 近似の明記: 立体の切断ではなく、断面(2D)のボロノイセルで破片の切り分けを示す最小形。種点は事前に置いた例。
// ph はループ内の位置(0..1)。時間の係数は整数周期か往復(tri)なので、ループの頭と尻で絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(4) // @default 4
uniform float uOn;           // 1 = セルごとに割れて破片が飛び散る / 0 = 割れずに一体のままになる // @default 1
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 clamp3(vec3 c) {
  return vec3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
vec2 seedPoint(int i) {
  float fi = float(i);
  float a = fi * 2.39996;
  float r = 0.10 + 0.34 * sqrt(fi / 17.0);
  return vec2(cos(a) * r * 0.78, sin(a) * r);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float impact = smoothstep(0.35, 0.75, tri);
    vec2 q = p;
    float f1 = 10.0;
    float f2 = 10.0;
    float id = 0.0;
    vec2 seedNear = vec2(0.0, 0.0);
    for (int i = 0; i < 18; i++) {
      vec2 seed = seedPoint(i);
      vec2 displaced = seed + normalize(seed - vec2(0.1, 0.05) + vec2(0.01, 0.0)) * impact * 0.22 * on;
      float d = length(q - displaced);
      if (d < f1) { f2 = f1; f1 = d; id = float(i); seedNear = displaced; }
      else if (d < f2) { f2 = d; }
    }
    float crack = smoothstep(0.030, 0.006, f2 - f1);
    float statue = smoothstep(0.02, -0.02, length(p * vec2(1.35, 1.0)) - 0.46 + impact * 0.10 * on);
    vec3 stone = mix(vec3(0.52, 0.50, 0.48), vec3(0.72, 0.70, 0.66), hash21(vec2(id, 6.0)));
    stone *= 0.8 + 0.35 * clamp(1.0 - f1 * 2.2, 0.0, 1.0);
    vec3 col = mix(vec3(0.42, 0.55, 0.72), vec3(0.76, 0.84, 0.92), uv.y);
    col = mix(col, stone, statue);
    col = mix(col, vec3(0.12, 0.11, 0.10), crack * statue * mix(0.25, 1.0, impact * on + 0.2));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
