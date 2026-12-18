// スピードランプ(見せ場でスロー)(GLSL)
// 芯の計算: 再生倍率を時間の関数として切り替え、見せ場だけスローにする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「跳ぶ瞬間だけ時間が遅くなり板の回転が見える」、on = 0 が「一定倍率で見せ場が一瞬で過ぎる」。
// 近似の明記: 倍率の積分は解析的に扱いやすい区分線形の歪み時間で近似する。スロー区間の倍率は0.16。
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
uniform float uLoop;         // ループ秒数(6) // @default 6
uniform float uOn;           // 1 = 跳ぶ瞬間だけ時間が遅くなり板の回転が見える / 0 = 一定倍率で見せ場が一瞬で過ぎる // @default 1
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
float rateAt(float t, float on) {
  float slow = smoothstep(0.38, 0.46, t) * (1.0 - smoothstep(0.58, 0.66, t));
  return mix(1.0, mix(1.35, 0.16, slow), on);
}
float warpedTime(float t, float on) {
  float slowAmt = 0.30 * smoothstep(0.38, 0.66, t);
  return clamp(mix(t, t * 1.18 - slowAmt, on), 0.0, 1.0);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float rate = rateAt(ph, on);
    float warped = warpedTime(ph, on);
    vec3 col = mix(vec3(0.55, 0.70, 0.88), vec3(0.85, 0.90, 0.96), uv.y);
    col = mix(col, vec3(0.38, 0.36, 0.34), step(uv.y, 0.20));
    float x = mix(-0.68, 0.68, warped);
    float jump = 4.0 * clamp((warped - 0.35) / 0.3, 0.0, 1.0) * (1.0 - clamp((warped - 0.35) / 0.3, 0.0, 1.0));
    vec2 hip = vec2(x, -0.18 + jump * 0.34);
    col = mix(col, vec3(0.22, 0.34, 0.62), smoothstep(0.070, 0.062, segd(p, hip, hip + vec2(0.05, 0.30))));
    col = mix(col, vec3(0.96, 0.80, 0.66), smoothstep(0.090, 0.082, length(p - (hip + vec2(0.07, 0.44)))));
    float boardAng = warped * TAU * 2.0;
    vec2 boardDir = vec2(cos(boardAng), sin(boardAng)) * 0.16;
    col = mix(col, vec3(0.85, 0.45, 0.25), smoothstep(0.022, 0.016, segd(p, hip + vec2(0.0, -0.16) - boardDir, hip + vec2(0.0, -0.16) + boardDir)));
    float graphY = 0.06 + rateAt(uv.x, on) * 0.10;
    col = mix(col, vec3(0.95, 0.80, 0.35), smoothstep(0.008, 0.004, abs(uv.y - graphY)));
    col = mix(col, vec3(0.95, 0.40, 0.30), smoothstep(0.006, 0.002, abs(uv.x - ph)) * step(uv.y, 0.20));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
