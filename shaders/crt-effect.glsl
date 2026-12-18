// CRTエフェクト(GLSL)
// 湾曲座標でゲーム画面を描き、走査線・RGB 縞・ビネット・ロールバーを重ねる。off は素の画面。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 6s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // CRT の強さ
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 pos = position;
  vec3 nrm = normal;
  // 形はそのまま、見え方はフラグメントで作る
  vUv = uv;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uAmount;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vPosW;
varying float vDepth;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}

vec3 gameScene(vec2 p, float t, float loopSec) {
  vec3 col = mix(vec3(0.10, 0.16, 0.42), vec3(0.35, 0.65, 0.95), p.y);
  // 雲
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 c = vec2(fract(0.15 + fi * 0.37 + t / loopSec * (1.0 + fi)), 0.72 + fi * 0.07);
    float d = length((p - c) * vec2(1.0, 2.6));
    col = mix(col, vec3(0.95), smoothstep(0.16, 0.10, d) * 0.9);
  }
  // 山と地面
  float hill = 0.34 + 0.10 * sin(p.x * 9.0) + 0.05 * sin(p.x * 23.0);
  col = mix(col, vec3(0.16, 0.42, 0.30), smoothstep(hill + 0.004, hill - 0.004, p.y));
  col = mix(col, vec3(0.55, 0.38, 0.20), smoothstep(0.20, 0.195, p.y));
  float bricks = step(0.5, fract(p.x * 14.0 + floor(p.y * 22.0) * 0.5)) * step(p.y, 0.20);
  col *= 1.0 - bricks * 0.18;
  // 跳ねる主人公とコイン
  float hop = abs(sin(t / loopSec * 6.2831853 * 3.0)) * 0.16;
  vec2 hero = vec2(0.32 + 0.08 * sin(t / loopSec * 6.2831853), 0.26 + hop);
  float hd = length((p - hero) * vec2(1.35, 1.0));
  col = mix(col, vec3(0.92, 0.25, 0.22), smoothstep(0.055, 0.048, hd));
  col = mix(col, vec3(0.98, 0.80, 0.65), smoothstep(0.035, 0.030, length((p - hero - vec2(0.0, 0.045)) * vec2(1.35, 1.0))));
  for (int i = 0; i < 4; i++) {
    vec2 c = vec2(0.55 + float(i) * 0.11, 0.42 + 0.03 * sin(t / loopSec * 6.2831853 * 2.0 + float(i)));
    float d = length((p - c) * vec2(1.35, 1.0));
    col = mix(col, vec3(1.0, 0.82, 0.20), smoothstep(0.028, 0.023, d));
  }
  // スコアバー
  col = mix(col, vec3(0.05, 0.05, 0.10), step(0.90, p.y) * 0.85);
  float digits = step(0.45, fract(p.x * 30.0)) * step(0.925, p.y) * step(p.y, 0.965) * step(p.x, 0.42);
  col = mix(col, vec3(1.0), digits);
  return col;
}

void main() {
  float t = uTime;
  float on = uOn;
  vec2 uv = vUv;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec4 result = vec4(0.0, 0.0, 0.0, 1.0);
  vec2 p = uv;
  vec2 cc = p * 2.0 - 1.0;
  float warpAmt = 0.12 * uAmount * on;
  vec2 warped = cc * (1.0 + warpAmt * dot(cc, cc) * 0.35);
  vec2 sp = warped * 0.5 + 0.5;
  float inside = step(0.0, sp.x) * step(sp.x, 1.0) * step(0.0, sp.y) * step(sp.y, 1.0);
  vec3 col = gameScene(clamp(sp, 0.0, 1.0), t, uLoop);
  if (on > 0.5) {
    float ca = 0.0035 * uAmount;
    col.r = gameScene(clamp(sp + vec2(ca, 0.0), 0.0, 1.0), t, uLoop).r;
    col.b = gameScene(clamp(sp - vec2(ca, 0.0), 0.0, 1.0), t, uLoop).b;
    float lum = dot(col, vec3(0.333));
    float scan = 0.72 + 0.28 * sin(sp.y * 760.0);
    scan = mix(scan, 1.0, lum * 0.55);
    col *= mix(1.0, scan, min(uAmount, 1.5));
    float grille = 0.82 + 0.18 * sin(sp.x * 1500.0);
    col *= mix(1.0, grille, min(uAmount, 1.5) * 0.8);
    float roll = exp(-pow((fract(sp.y - t / uLoop * 2.0) - 0.5) * 5.0, 2.0));
    col += vec3(0.10, 0.11, 0.12) * roll * uAmount;
    col *= 0.97 + 0.03 * sin(t / uLoop * 6.2831853 * 30.0);
    float vig = 1.0 - 0.55 * pow(length(cc), 2.6) * uAmount;
    col *= clamp(vig, 0.15, 1.0);
  }
  col = mix(vec3(0.01), col, inside);
  result = vec4(col, 1.0);
  float alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
