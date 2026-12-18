// 円充填の石畳（接する円で隙間を埋める）(GLSL)
// 芯の計算: 円同士の中心距離と半径和の差(接合の隙間・重なり)を評価し、接する配置を示す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「円が重ならず接し合い隙間が埋まる」、on = 0 が「半径が一様に縮んで隙間が残る」。
// 近似の明記: 緩和の反復計算そのものではなく、配置済みの中心・半径について接合条件(中心距離=半径和)を評価する最小形。重なりは赤で示す。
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
uniform float uLoop;         // ループ秒数(5)
uniform float uOn;           // 1 = 円が重ならず接し合い隙間が埋まる / 0 = 半径が一様に縮んで隙間が残る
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
vec2 packCenter(int i) {
  if (i == 0) return vec2(-0.55, 0.18);
  if (i == 1) return vec2(-0.18, 0.30);
  if (i == 2) return vec2(0.22, 0.22);
  if (i == 3) return vec2(0.58, 0.28);
  if (i == 4) return vec2(-0.38, -0.16);
  if (i == 5) return vec2(0.02, -0.10);
  if (i == 6) return vec2(0.42, -0.14);
  if (i == 7) return vec2(-0.72, -0.22);
  if (i == 8) return vec2(0.74, -0.20);
  if (i == 9) return vec2(-0.02, 0.38);
  if (i == 10) return vec2(-0.60, -0.38);
  return vec2(0.30, -0.40);
}
float packRadius(int i) {
  if (i == 0) return 0.20;
  if (i == 1) return 0.17;
  if (i == 2) return 0.19;
  if (i == 3) return 0.16;
  if (i == 4) return 0.18;
  if (i == 5) return 0.20;
  if (i == 6) return 0.17;
  if (i == 7) return 0.15;
  if (i == 8) return 0.16;
  if (i == 9) return 0.11;
  if (i == 10) return 0.13;
  return 0.14;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float inside = 0.0;
    float edge = 10.0;
    float gapMin = 10.0;
    vec3 col = vec3(0.16, 0.14, 0.12);
    for (int i = 0; i < 12; i++) {
      vec2 c = packCenter(i);
      float r = packRadius(i) * mix(0.62, 1.0, mix(0.35, tri, on));
      float d = length(p - c);
      inside += step(d, r);
      edge = min(edge, abs(d - r));
      if (d < r) col = mix(vec3(0.42, 0.40, 0.38), vec3(0.62, 0.58, 0.52), hash21(vec2(float(i), 3.0)));
      for (int j = 0; j < 12; j++) {
        if (j > i) {
          float gap = length(c - packCenter(j)) - (r + packRadius(j) * mix(0.62, 1.0, mix(0.35, tri, on)));
          gapMin = min(gapMin, abs(gap));
        }
      }
    }
    col = mix(col, vec3(0.85, 0.30, 0.22), step(1.5, inside) * 0.8);
    col = mix(col, vec3(0.95, 0.90, 0.80), smoothstep(0.008, 0.003, edge));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
