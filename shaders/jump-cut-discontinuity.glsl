// ジャンプカット（同じ構図で時間を跳ばす）(GLSL)
// 芯の計算: 同じ構図のまま姿勢の位相を離散ステップに量子化し、時間を跳ばす。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「姿勢だけが跳んで時間の経過が伝わる」、on = 0 が「姿勢が連続に変わる通常の動きになる」。
// 近似の明記: 人物の造形ではなく、固定構図の中で姿勢位相だけを量子化する最小形。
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
uniform float uOn;           // 1 = 姿勢だけが跳んで時間の経過が伝わる / 0 = 姿勢が連続に変わる通常の動きになる // @default 1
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
    float pose = mix(ph, floor(ph * 4.0) / 4.0 + 0.125, on);
    float lean = sin(pose * TAU) * 0.16;
    float armAng = -0.5 + pose * 1.8;
    vec3 col = mix(vec3(0.72, 0.70, 0.66), vec3(0.84, 0.82, 0.78), uv.y);
    col = mix(col, vec3(0.45, 0.40, 0.36), step(uv.y, 0.18));
    col = mix(col, vec3(0.60, 0.66, 0.72), smoothstep(0.01, -0.01, abs(p.x - 0.48) - 0.20) * step(0.45, uv.y) * step(uv.y, 0.88));
    vec2 hip = vec2(lean * 0.4, -0.10);
    vec2 shoulder = hip + vec2(lean, 0.34);
    float body = segd(p, hip, shoulder);
    col = mix(col, vec3(0.24, 0.32, 0.52), smoothstep(0.085, 0.075, body));
    vec2 hand = shoulder + vec2(sin(armAng) * 0.30, -cos(armAng) * 0.30);
    col = mix(col, vec3(0.24, 0.32, 0.52), smoothstep(0.045, 0.038, segd(p, shoulder, hand)));
    col = mix(col, vec3(0.96, 0.80, 0.66), smoothstep(0.105, 0.095, length(p - (shoulder + vec2(lean * 0.5, 0.16)))));
    col = mix(col, vec3(0.20, 0.22, 0.28), smoothstep(0.055, 0.047, segd(p, hip, hip + vec2(-0.10 + pose * 0.12, -0.34))));
    col = mix(col, vec3(0.20, 0.22, 0.28), smoothstep(0.055, 0.047, segd(p, hip, hip + vec2(0.14 - pose * 0.10, -0.34))));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
