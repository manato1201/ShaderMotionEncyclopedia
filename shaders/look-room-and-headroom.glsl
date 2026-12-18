// 視線の先と頭上に余白を残す(GLSL)
// 芯の計算: 視線の先に空間を残し頭上に余白を取る構図の置き方を示す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「向いた側に空間があり自然に見える」、on = 0 が「向いた側が壁に近く窮屈に見える」。
// 近似の明記: 構図の置き方を示す模式図で、余白の割合(視線側約62%・頭上約12%)は目安の配置として置く。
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
uniform float uOn;           // 1 = 向いた側に空間があり自然に見える / 0 = 向いた側が壁に近く窮屈に見える // @default 1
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
    float faceDir = 1.0;
    float subjX = mix(0.42, -0.34, on) + (tri - 0.5) * 0.10; // 被写体がゆっくり横へ寄る
    float headY = mix(0.30, 0.16, on) + sin(ph * TAU) * 0.015;
    vec3 col = mix(vec3(0.66, 0.72, 0.80), vec3(0.86, 0.90, 0.94), uv.y);
    col = mix(col, vec3(0.42, 0.48, 0.40), step(uv.y, 0.22));
    col = mix(col, vec3(0.55, 0.62, 0.70), smoothstep(0.01, -0.01, abs(p.x - 0.62) - 0.16) * step(0.30, uv.y));
    vec2 headC = vec2(subjX, headY);
    col = mix(col, vec3(0.30, 0.38, 0.58), smoothstep(0.02, -0.02, abs(p.x - subjX) - 0.17) * step(p.y, headY - 0.16));
    col = mix(col, vec3(0.96, 0.80, 0.66), smoothstep(0.155, 0.145, length((p - headC) * vec2(1.12, 1.0))));
    col = mix(col, vec3(0.10, 0.08, 0.08), smoothstep(0.028, 0.022, length(p - (headC + vec2(0.055 * faceDir, 0.02)))));
    float guide = smoothstep(0.004, 0.001, abs(uv.x - 1.0 / 3.0)) + smoothstep(0.004, 0.001, abs(uv.x - 2.0 / 3.0));
    col = mix(col, vec3(1.0, 0.85, 0.40), clamp(guide, 0.0, 1.0) * 0.35 * on);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
