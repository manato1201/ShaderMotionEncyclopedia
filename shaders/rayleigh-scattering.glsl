// 青空と夕日（レイリー散乱）(GLSL)
// 芯の計算: 散乱係数が波長の4乗に反比例することから、太陽高度で空と夕日の色を決める。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「昼は青空、夕方は青を失って赤くなる」、on = 0 が「波長によらない一様な減衰で色が移らない」。
// 近似の明記: 大気の散乱積分ではなく、β∝1/λ^4 と透過率 exp(-β×エアマス) の関係だけを取り出す最小形。expのベクトル演算は成分ごと。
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
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 昼は青空、夕方は青を失って赤くなる / 0 = 波長によらない一様な減衰で色が移らない
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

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
    float elev = mix(0.72, -0.12, tri);
    float airMass = 1.0 / max(elev + 0.18, 0.06);
    vec3 beta = vec3(pow(550.0 / 650.0, 4.0), 1.0, pow(550.0 / 450.0, 4.0)) * 0.55;
    float am = airMass * mix(0.55, 1.0, on);
    vec3 transmittance = vec3(exp(-beta.x * am), exp(-beta.y * am), exp(-beta.z * am));
    float flatT = exp(-0.55 * airMass);
    vec3 transFlat = vec3(flatT, flatT, flatT);
    vec3 trans = mix(transFlat, transmittance, on);
    vec3 skyScatter = vec3((1.0 - trans.x) * 0.55, (1.0 - trans.y) * 0.68, (1.0 - trans.z) * 1.0);
    float horizon = smoothstep(0.42, 0.30, uv.y);
    vec3 sky = mix(skyScatter * 0.85, trans * vec3(1.0, 0.92, 0.80), pow(horizon, 2.0) * 0.7);
    vec2 sun = vec2(0.35, mix(0.34, -0.06, tri));
    sky += trans * vec3(1.2, 1.05, 0.85) * exp(-length(p - sun) * 7.0);
    vec3 sea = sky * vec3(0.45, 0.55, 0.70) * (0.85 + 0.15 * sin(p.x * 40.0 + ph * TAU * 2.0));
    vec3 col = mix(sea, sky, step(0.30, uv.y));
    return clamp3(col);
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
