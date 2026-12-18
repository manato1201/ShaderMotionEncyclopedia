// 自動露出(明暗への追従)(GLSL)
// 芯の計算: 画面輝度の分布(明部と暗部の割合)から代表輝度を求め、露出を少し遅れて追従させる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「露出が遅れて追従し被写体が読める明るさに保たれる」、on = 0 が「露出固定で白飛びと黒潰れが起きる」。
// 近似の明記: 実画像のヒストグラム集計ではなく、明部34%・暗部66%の2山分布として代表輝度(対数平均)を解析的に求める最小形。追従の遅れは位相をずらして表す。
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
uniform float uLoop;         // ループ秒数(10)
uniform float uOn;           // 1 = 露出が遅れて追従し被写体が読める明るさに保たれる / 0 = 露出固定で白飛びと黒潰れが起きる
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
    float scene = mix(-1.8, 2.2, tri);
    float lagTri = 1.0 - abs(1.0 - 2.0 * fract(ph - 0.045));
    float sceneLag = mix(-1.8, 2.2, lagTri);
    float brightFrac = 0.34;
    float lumBright = exp2(scene + 1.6);
    float lumDark = exp2(scene - 1.9);
    float meanLog = brightFrac * log2(lumBright) + (1.0 - brightFrac) * log2(lumDark);
    float meanLogLag = brightFrac * (sceneLag + 1.6) + (1.0 - brightFrac) * (sceneLag - 1.9);
    float exposure = exp2(-mix(meanLog, meanLogLag, on) * on);
    float windowMask = smoothstep(0.02, -0.02, abs(p.x + 0.42) - 0.30) * smoothstep(0.02, -0.02, abs(p.y - 0.08) - 0.30);
    vec3 hdr = mix(vec3(lumDark, lumDark * 0.92, lumDark * 0.85),
                   vec3(lumBright, lumBright * 0.96, lumBright * 0.88), windowMask);
    hdr *= 0.75 + 0.25 * sin(p.x * 22.0) * sin(p.y * 18.0);
    vec3 col = hdr * exposure * 0.55;
    float bin = floor(uv.x * 16.0);
    float binCenter = -3.0 + bin * 0.4;
    float hist = brightFrac * exp(-pow((binCenter - (scene + 1.6)) * 1.8, 2.0))
               + (1.0 - brightFrac) * exp(-pow((binCenter - (scene - 1.9)) * 1.8, 2.0));
    float bar = step(uv.y, 0.04 + hist * 0.16) * step(0.03, uv.y);
    col = mix(col, vec3(0.95, 0.80, 0.35), bar * 0.85);
    return clamp3(col);
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
