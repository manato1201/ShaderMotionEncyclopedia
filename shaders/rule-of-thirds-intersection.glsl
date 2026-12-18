// 三分割構図(交点に主役を置く)(GLSL)
// 芯の計算: 主役を三分割の交点に置き地平線を下1/3に合わせる構図。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「灯台が左1/3の交点に立ち空と海が広がる」、on = 0 が「主役も地平線も中央で窮屈になる」。
// 近似の明記: 構図を示す模式図。交点と地平線の位置関係が芯。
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
uniform float uOn;           // 1 = 灯台が左1/3の交点に立ち空と海が広がる / 0 = 主役も地平線も中央で窮屈になる // @default 1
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
    float horizon = mix(0.50, 1.0 / 3.0, on);
    float towerX = mix(0.0, -0.30, on);
    vec3 sky = mix(vec3(0.98, 0.72, 0.45), vec3(0.45, 0.65, 0.90), clamp((uv.y - horizon) * 1.6, 0.0, 1.0));
    vec3 sea = mix(vec3(0.16, 0.38, 0.58), vec3(0.35, 0.58, 0.78), uv.y / max(horizon, 0.01));
    sea *= 0.92 + 0.08 * sin(p.x * 34.0 + p.y * 60.0 - ph * TAU * 2.0);
    vec3 col = mix(sea, sky, step(horizon, uv.y));
    float tower = smoothstep(0.008, -0.008, abs(p.x - towerX) - mix(0.045, 0.030, clamp((uv.y - horizon) * 2.2, 0.0, 1.0)))
      * step(horizon, uv.y) * step(uv.y, horizon + 0.34);
    float stripe = step(0.5, fract((uv.y - horizon) * 9.0));
    col = mix(col, mix(vec3(0.92, 0.90, 0.86), vec3(0.80, 0.28, 0.24), stripe), tower);
    vec2 lamp = vec2(towerX, (horizon + 0.36 - 0.5));
    col += vec3(1.0, 0.88, 0.55) * exp(-length(p - lamp) * 12.0) * (0.5 + 0.5 * sin(ph * TAU * 2.0));
    float guide = smoothstep(0.0035, 0.001, abs(uv.x - 1.0 / 3.0)) + smoothstep(0.0035, 0.001, abs(uv.x - 2.0 / 3.0))
      + smoothstep(0.0035, 0.001, abs(uv.y - 1.0 / 3.0)) + smoothstep(0.0035, 0.001, abs(uv.y - 2.0 / 3.0));
    col = mix(col, vec3(1.0, 1.0, 1.0), clamp(guide, 0.0, 1.0) * 0.28 * on);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
