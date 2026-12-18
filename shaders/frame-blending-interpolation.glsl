// フレームブレンド(コマ間の二重像)(GLSL)
// 芯の計算: 前後コマを半透明で重ね、主像を補間位置に置いて時間の段差を和らげる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「前後のコマが二重像として残り動きが滑らかに見える」、on = 0 が「低フレームレートのまま段差が見える」。
// 近似の明記: 実映像のコマ合成ではなく、移動する円で前後コマの重ねと主像の補間位置を示す最小形。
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
uniform float uOn;           // 1 = 前後のコマが二重像として残り動きが滑らかに見える / 0 = 低フレームレートのまま段差が見える // @default 1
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
    float frames = 6.0;
    float stepped = floor(ph * frames) / frames;
    vec3 col = mix(vec3(0.10, 0.12, 0.16), vec3(0.20, 0.23, 0.30), uv.y);
    col = mix(col, vec3(0.16, 0.20, 0.16), step(uv.y, 0.24));
    for (int i = -1; i <= 1; i++) {
      float fi = float(i);
      float t = mix(stepped, ph + fi / frames, on);
      vec2 c = vec2(mix(-0.65, 0.65, fract(t)), -0.05 + 0.22 * sin(fract(t) * TAU));
      float alpha = i == 0 ? 1.0 : 0.38 * on;
      float disc = smoothstep(0.115, 0.105, length(p - c));
      col = mix(col, vec3(0.95, 0.62, 0.28), disc * alpha);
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
