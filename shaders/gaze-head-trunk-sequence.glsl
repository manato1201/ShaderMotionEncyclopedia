// 振り向きの順序(視線→頭→体幹)(GLSL)
// 芯の計算: 視線・頭・体幹の順に遅延と振幅を分けて回し、振り向きの順序を作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「視線が先に動き頭と体幹が遅れてついてくる」、on = 0 が「全身が同時に回る機械的な動きになる」。
// 近似の明記: 骨格アニメーションではなく、部位ごとの遅延量(視線先行・頭・体幹の順)を位相のずれで表す最小形。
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
uniform float uLoop;         // ループ秒数(5) // @default 5
uniform float uOn;           // 1 = 視線が先に動き頭と体幹が遅れてついてくる / 0 = 全身が同時に回る機械的な動きになる // @default 1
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
    float target = mix(-0.85, 0.85, tri);
    float gaze = mix(target, mix(-0.85, 0.85, 1.0 - abs(1.0 - 2.0 * fract(ph + 0.05))), on);
    float head = mix(target, mix(-0.85, 0.85, 1.0 - abs(1.0 - 2.0 * fract(ph - 0.045))), on);
    float trunk = mix(target, mix(-0.85, 0.85, 1.0 - abs(1.0 - 2.0 * fract(ph - 0.10))), on);
    vec3 col = mix(vec3(0.12, 0.13, 0.17), vec3(0.24, 0.25, 0.32), uv.y);
    float body = smoothstep(0.02, -0.02, abs(p.x - trunk * 0.16) - 0.30) * step(uv.y, 0.42);
    col = mix(col, vec3(0.30, 0.42, 0.62), body);
    vec2 headC = vec2(head * 0.22, 0.16);
    float headMask = smoothstep(0.02, -0.02, length((p - headC) * vec2(1.15, 1.0)) - 0.20);
    col = mix(col, vec3(0.96, 0.80, 0.66), headMask);
    vec2 eyeC = headC + vec2(gaze * 0.10, 0.03);
    col = mix(col, vec3(0.10, 0.08, 0.08), smoothstep(0.035, 0.028, length(p - eyeC)));
    vec2 gazeEnd = eyeC + vec2(sin(gaze) * 0.55, cos(gaze) * 0.10 - 0.02);
    col = mix(col, vec3(1.0, 0.80, 0.35), smoothstep(0.010, 0.005, segd(p, eyeC, gazeEnd)) * 0.8);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
