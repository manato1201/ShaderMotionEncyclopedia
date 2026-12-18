// 中心だけ時間が遅い(時間膨張)(GLSL)
// 芯の計算: 場所ごとの時間倍率を位相の歪みとして掛け、中心だけ動きと時計を遅らせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「球の内側だけボールと時計がゆっくり進む」、on = 0 が「どこでも同じ速さで進む」。
// 近似の明記: 倍率を積分するとループ両端で位相が跳ぶため、最小形では位相を歪める形(微分が局所倍率になる近似)で表し、中心で倍率約0.16になる。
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
uniform float uOn;           // 1 = 球の内側だけボールと時計がゆっくり進む / 0 = どこでも同じ速さで進む // @default 1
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
    vec2 center = vec2(0.0, 0.02);
    float field = exp(-pow(length(p - center) / 0.42, 2.0));
    float rate = mix(1.0, 1.0 - 0.84 * field, on);
    vec3 col = mix(vec3(0.07, 0.08, 0.13), vec3(0.14, 0.16, 0.24), uv.y);
    float warped = ph - 0.134 * sin(ph * TAU) * (1.0 - rate);
    float ballAng = warped * TAU * 2.0;
    vec2 ball = center + vec2(cos(ballAng) * 0.62, sin(ballAng) * 0.30);
    float ballField = exp(-pow(length(ball - center) / 0.42, 2.0));
    col += vec3(0.35, 0.75, 1.0) * exp(-abs(length(p - center) - 0.42) * 30.0) * 0.7 * on;
    col = mix(col, vec3(0.95, 0.62, 0.28), smoothstep(0.075, 0.066, length(p - ball)));
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 clockC = vec2(-0.62 + fi * 0.62, -0.34);
      float f2 = exp(-pow(length(clockC - center) / 0.42, 2.0));
      float w2 = ph - 0.134 * sin(ph * TAU) * 0.84 * f2 * on;
      vec2 hand = clockC + vec2(sin(w2 * TAU * 2.0), cos(w2 * TAU * 2.0)) * 0.085;
      col = mix(col, vec3(0.92, 0.92, 0.90), smoothstep(0.105, 0.098, length(p - clockC)));
      col = mix(col, vec3(0.12, 0.12, 0.14), smoothstep(0.012, 0.007, segd(p, clockC, hand)));
    }
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
