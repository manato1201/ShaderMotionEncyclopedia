// オニオンスキン(前後コマの重ね表示)(GLSL)
// 芯の計算: 現在コマの前後±7コマを薄く重ね、動きの間隔を確認できるようにする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「前後のコマが薄く重なって動きのつながりが見える」、on = 0 が「現在コマだけが表示される」。
// 近似の明記: 作画は模式図。芯は前後コマの位相をずらして不透明度を落として重ねること。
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
uniform float uLoop;         // ループ秒数(10) // @default 10
uniform float uOn;           // 1 = 前後のコマが薄く重なって動きのつながりが見える / 0 = 現在コマだけが表示される // @default 1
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
    vec3 col = mix(vec3(0.88, 0.87, 0.84), vec3(0.95, 0.94, 0.91), uv.y);
    col = mix(col, vec3(0.70, 0.68, 0.64), step(uv.y, 0.16));
    float frame = floor(ph * 24.0);
    for (int i = -7; i <= 7; i++) {
      float fi = float(i);
      float t = fract((frame + fi * on) / 24.0);
      vec2 c = vec2(mix(-0.62, 0.62, t), -0.08 + 0.34 * sin(t * TAU));
      float alpha = i == 0 ? 1.0 : (0.34 - abs(fi) * 0.035) * on;
      vec3 tint = fi < 0.0 ? vec3(0.25, 0.55, 0.95) : vec3(0.95, 0.45, 0.25);
      if (i == 0) tint = vec3(0.14, 0.14, 0.18);
      float disc = smoothstep(0.105, 0.096, length(p - c));
      float limb = smoothstep(0.040, 0.034, segd(p, c, c + vec2(0.16 * sin(t * TAU * 2.0), -0.24)));
      col = mix(col, tint, max(disc, limb) * alpha);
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
