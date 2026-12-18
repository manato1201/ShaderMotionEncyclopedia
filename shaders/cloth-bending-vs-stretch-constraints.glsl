// 垂れる布の曲げ拘束(GLSL)
// 芯の計算: 曲げ拘束が折れ目の曲率を抑える様子を、襞の波長と振幅・陰影の滑らかさで表す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「曲げ拘束で折れ目がなめらかになり自然に垂れる」、on = 0 が「曲げ拘束なしで鋭い折れ目が立つ」。
// 近似の明記: 布シミュレーションの拘束解法ではなく、曲げ拘束の有無で変わる襞の波長・振幅・曲率の見た目を解析的に表す最小形。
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
uniform float uLoop;         // ループ秒数(8) // @default 8
uniform float uOn;           // 1 = 曲げ拘束で折れ目がなめらかになり自然に垂れる / 0 = 曲げ拘束なしで鋭い折れ目が立つ // @default 1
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
    float sway = 0.05 * sin(ph * TAU);
    float x = p.x + sway * (0.5 - uv.y);
    float waveOn = sin(x * 9.0 + 0.6 * sin(uv.y * 3.0));
    float waveOff = sin(x * 17.0) * 0.7 + 0.45 * sin(x * 31.0 + 1.7);
    float fold = mix(waveOff, waveOn, on);
    float deriv = mix(17.0 * cos(x * 17.0) + 14.0 * cos(x * 31.0 + 1.7), 9.0 * cos(x * 9.0 + 0.6 * sin(uv.y * 3.0)), on);
    float amp = mix(0.24, 0.17, on);
    float shade = clamp(0.55 + deriv * amp * 0.16, 0.05, 1.15);
    float hem = 0.10 + fold * amp * 0.35;
    float cloth = step(hem, uv.y) * step(abs(p.x), 0.72);
    vec3 col = mix(vec3(0.13, 0.12, 0.14), vec3(0.24, 0.20, 0.18), uv.y);
    vec3 clothCol = vec3(0.62, 0.30, 0.34) * shade;
    clothCol *= 0.85 + 0.15 * sin(uv.y * 60.0);
    col = mix(col, clothCol, cloth);
    col = mix(col, vec3(0.35, 0.28, 0.20), smoothstep(0.012, 0.006, abs(uv.y - 0.94)));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
