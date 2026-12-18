// 地形の適応テッセレーション（近い所・急な所だけ細かく）(GLSL)
// 芯の計算: 画面上の大きさと斜面の急さから分割段数を決め、近い所・急な所だけ格子を細かくする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「近い所・急な所だけ細かく割れる」、on = 0 が「全面が同じ粗さで稜線が角ばる」。
// 近似の明記: 実際のテッセレーション段ではなく、分割段数の決定式と、その密度のワイヤーフレーム表示による最小再現。log2は段数の量子化に使う。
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
uniform float uOn;           // 1 = 近い所・急な所だけ細かく割れる / 0 = 全面が同じ粗さで稜線が角ばる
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
    float hgt = 0.55 * exp(-pow((p.x + 0.35) * 1.6, 2.0)) + 0.38 * exp(-pow((p.x - 0.55) * 2.4, 2.0));
    float slope = abs(-1.76 * (p.x + 0.35) * exp(-pow((p.x + 0.35) * 1.6, 2.0))
                      -1.82 * (p.x - 0.55) * exp(-pow((p.x - 0.55) * 2.4, 2.0)));
    float screenSize = mix(0.35, 1.6, uv.y);
    float factor = screenSize * (0.35 + slope * 1.8);
    float level = clamp(floor(log2(max(factor, 0.001))) + 2.0, 0.0, 3.0);
    float density = mix(6.0, 6.0 * exp2(level), on);
    vec2 g = vec2(p.x * density, (p.y + hgt * 0.55) * density * 0.62);
    vec2 f = abs(fract(g) - 0.5);
    float wire = smoothstep(0.46, 0.5, max(f.x, f.y));
    float diag = smoothstep(0.47, 0.5, abs(fract(g.x + g.y) - 0.5));
    float land = smoothstep(0.02, -0.02, p.y + 0.28 - hgt * 0.55);
    vec3 base = mix(vec3(0.62, 0.74, 0.86), vec3(0.30, 0.42, 0.28), land);
    base = mix(base, vec3(0.45, 0.36, 0.26), land * clamp(slope, 0.0, 1.0));
    vec3 col = mix(base, vec3(0.08, 0.10, 0.12), max(wire, diag * 0.7) * land);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
