// 関節補正ブレンドシェイプ(肘と肩の膨らみ)(GLSL)
// 芯の計算: 肩と肘の補正量の合計に上限を設け、膨らみすぎを防ぐ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「合計に上限があり自然な力こぶになる」、on = 0 が「単純加算で上腕が不自然に太くなる」。
// 近似の明記: 補正形状の頂点変位ではなく、重みの合計と上限 min(raw,1)×0.28 が膨らみ量を決める関係を腕の太さで示す最小形。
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
uniform float uOn;           // 1 = 合計に上限があり自然な力こぶになる / 0 = 単純加算で上腕が不自然に太くなる // @default 1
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
    float shoulderW = 0.85 * tri;
    float elbowW = 0.80 * smoothstep(0.15, 0.85, tri);
    float raw = shoulderW + elbowW;
    float bulge = mix(raw, min(raw, 1.0), on) * 0.28;
    float profile = exp(-pow((p.x + 0.05) * 2.4, 2.0));
    float radius = 0.13 + bulge * profile * 0.55;
    float arm = smoothstep(0.01, -0.01, abs(p.y - 0.05 * sin(p.x * 2.0)) - radius) * step(abs(p.x), 0.78);
    vec3 col = mix(vec3(0.14, 0.15, 0.19), vec3(0.26, 0.27, 0.33), uv.y);
    vec3 skin = vec3(0.94, 0.76, 0.60) * (0.75 + 0.35 * clamp(1.0 - abs(p.y) / max(radius, 0.02), 0.0, 1.0));
    col = mix(col, skin, arm);
    float barW = clamp(raw, 0.0, 1.65) / 1.65;
    float bar = step(uv.y, 0.10) * step(0.05, uv.y) * step(uv.x, 0.08 + barW * 0.84);
    col = mix(col, vec3(0.95, 0.55, 0.30), bar);
    float capMark = smoothstep(0.004, 0.001, abs(uv.x - (0.08 + 0.84 / 1.65))) * step(uv.y, 0.13) * on;
    col = mix(col, vec3(0.95, 0.92, 0.85), capMark);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
