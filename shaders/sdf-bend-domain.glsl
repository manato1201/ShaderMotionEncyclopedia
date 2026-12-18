// 形を弧に沿って曲げる（ドメインベンド）(GLSL)
// 芯の計算: 座標ごと弧に沿って回すドメインベンドで、断面を保ったまま形を曲げる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「橋が断面を保ったまま弧に沿ってしなる」、on = 0 が「まっすぐなままになる」。
// 近似の明記: ベンドは距離を歪めるため、距離場の値は近似になる(描画の輪郭として使う最小形)。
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
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 橋が断面を保ったまま弧に沿ってしなる / 0 = まっすぐなままになる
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
    float k = mix(0.0, 0.85, on) * (0.55 + 0.45 * tri);
    vec2 q = p;
    if (abs(k) > 0.001) {
      float ang = k * p.x;
      float c = cos(ang);
      float s = sin(ang);
      vec2 r = vec2(p.x, p.y - 1.0 / k);
      q = vec2(c * r.x - s * r.y, s * r.x + c * r.y);
      q.y += 1.0 / k;
      q.x = p.x;
    }
    float deck = abs(q.y - 0.02) - 0.055;
    float arch = abs(length(q - vec2(0.0, -0.55)) - 0.62) - 0.035;
    float pillar = min(abs(q.x + 0.42) - 0.035, abs(q.x - 0.42) - 0.035);
    pillar = max(pillar, abs(q.y + 0.22) - 0.24);
    float d = min(deck, min(arch, pillar));
    d = max(d, abs(q.x) - 0.78);
    vec3 col = mix(vec3(0.55, 0.68, 0.85), vec3(0.85, 0.90, 0.96), uv.y);
    col = mix(col, vec3(0.25, 0.45, 0.62), step(uv.y, 0.16));
    float stripe = 0.85 + 0.15 * sin(q.x * 40.0);
    col = mix(col, vec3(0.62, 0.34, 0.26) * stripe, smoothstep(0.010, -0.010, d));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
