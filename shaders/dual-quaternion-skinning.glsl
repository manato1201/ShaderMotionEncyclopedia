// ねじれた腕の太さを保つ(DQスキニング)(GLSL)
// 芯の計算: 2ボーンの重みブレンドで、回転として補間するDQと行列平均(LBS)の断面の潰れを比べる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「DQではねじっても断面の太さが保たれる」、on = 0 が「LBSでは関節部がキャンディ包みのように潰れる」。
// 近似の明記: 頂点ごとのDQブレンドそのものではなく、重み w とねじれ角からLBSの断面縮小率 sqrt(1-2w(1-w)(1-cosθ)) を解析的に求める最小形。DQ側は回転補間なので半径が保たれる。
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
uniform float uLoop;         // ループ秒数(10) // @default 10
uniform float uOn;           // 1 = DQではねじっても断面の太さが保たれる / 0 = LBSでは関節部がキャンディ包みのように潰れる // @default 1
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
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float twist = radians(160.0) * tri;
    float w = smoothstep(-0.25, 0.25, p.x);
    float lbsScale = sqrt(max(1.0 - 2.0 * w * (1.0 - w) * (1.0 - cos(twist)), 0.02));
    float radius = 0.20 * mix(lbsScale, 1.0, on);
    float arm = smoothstep(0.01, -0.01, abs(p.y) - radius) * step(abs(p.x), 0.80);
    float ang = twist * w;
    float stripe = 0.5 + 0.5 * sin((p.y / max(radius, 0.02)) * 3.0 + ang * 2.0 + p.x * 4.0);
    vec3 col = mix(vec3(0.12, 0.13, 0.17), vec3(0.22, 0.24, 0.30), uv.y);
    vec3 sleeve = mix(vec3(0.25, 0.45, 0.70), vec3(0.85, 0.55, 0.30), stripe);
    col = mix(col, sleeve, arm);
    col = mix(col, vec3(0.95, 0.90, 0.80), smoothstep(0.006, 0.002, abs(p.x)) * arm);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
