// ガラスを伝う雨滴(GLSL)
// 背景の街明かりを滴の内側だけ反転・圧縮して引く。伝う滴は尾の筋を残す。off は乾いたガラス。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 8s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 雨滴の量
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

vec3 cityBg(vec2 p) {
  vec3 col = mix(vec3(0.03, 0.05, 0.10), vec3(0.10, 0.13, 0.22), p.y);
  col += vec3(0.05, 0.04, 0.02) * pow(1.0 - p.y, 2.0);
  vec2 g = p * vec2(18.0, 10.0);
  vec2 id = floor(g);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(float(i), float(j));
    float h = hash21(c);
    if (h < 0.45) continue;
    vec2 center = (c + 0.5 + (vec2(hash21(c + 7.1), hash21(c + 3.7)) - 0.5) * 0.7) / vec2(18.0, 10.0);
    float d = length((p - center) * vec2(1.6, 1.0));
    vec3 warm = mix(vec3(1.0, 0.62, 0.28), vec3(0.35, 0.85, 0.95), step(0.8, hash21(c + 1.3)));
    col += warm * exp(-d * d * 900.0) * (0.5 + h);
    col += warm * exp(-d * d * 60.0) * 0.10;
  }
  float sil = smoothstep(0.30 + 0.10 * vnoise(vec2(p.x * 6.0, 0.0)), 0.28, p.y);
  col = mix(col, vec3(0.015, 0.02, 0.035), sil * 0.85);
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
  vec3 col = cityBg(p);
  if (on > 0.5) {
    // 静止した小滴: 細かいセルに 1 個ずつ
    vec2 g1 = p * vec2(46.0, 28.0);
    vec2 id1 = floor(g1);
    vec2 c1 = (id1 + 0.2 + 0.6 * vec2(hash21(id1), hash21(id1 + 5.2))) / vec2(46.0, 28.0);
    float r1 = 0.006 + 0.010 * hash21(id1 + 9.4);
    float d1 = length((p - c1) * vec2(1.6, 1.0));
    float m1 = smoothstep(r1, r1 * 0.55, d1) * step(hash21(id1 + 2.8), 0.35 * uAmount);
    vec2 refr1 = c1 + (c1 - p) * 2.2;
    col = mix(col, cityBg(refr1) * 1.5 + 0.04, m1 * 0.9);
    col += vec3(0.5, 0.6, 0.7) * smoothstep(r1, r1 * 0.8, d1) * smoothstep(r1 * 0.45, r1 * 0.75, d1) * m1 * 0.35;
    // 伝う滴: 列ごとに時刻をずらして下へ
    vec2 g2 = vec2(p.x * 14.0, p.y * 8.0);
    vec2 id2 = floor(g2);
    float h2 = hash21(id2 + 13.7);
    float cyc = fract(h2 + t / uLoop * (1.0 + floor(h2 * 2.0)));
    float dropY = 1.05 - cyc * 1.25;
    float dropX = (id2.x + 0.25 + 0.5 * hash21(id2 + 4.1)) / 14.0
                + 0.008 * sin((p.y * 40.0) + h2 * 40.0);
    float r2 = (0.014 + 0.016 * hash21(id2 + 6.6)) * min(uAmount, 1.4);
    vec2 dp = (p - vec2(dropX, dropY)) * vec2(1.6, 1.0);
    float d2 = length(dp * vec2(1.0, 0.82));
    float m2 = smoothstep(r2, r2 * 0.5, d2) * step(hash21(id2 + 8.9), 0.55 * uAmount);
    vec2 refr2 = vec2(dropX, dropY) + (vec2(dropX, dropY) - p) * 2.6;
    col = mix(col, cityBg(refr2) * 1.7 + 0.05, m2 * 0.92);
    col += vec3(0.8, 0.9, 1.0) * exp(-pow(length(dp - vec2(-r2 * 0.35, r2 * 0.4)) / (r2 * 0.45), 2.0)) * m2 * 0.7;
    // 尾の筋: 滴の上側に細く残る
    float trail = smoothstep(0.010, 0.002, abs(p.x - dropX))
                * smoothstep(dropY + 0.34, dropY + 0.02, p.y) * step(dropY, p.y)
                * step(hash21(id2 + 8.9), 0.55 * uAmount);
    col = mix(col, cityBg(p + vec2(0.0, -0.05)) * 1.35 + 0.03, trail * 0.55);
  }
  result = vec4(col, 1.0);
  col = result.rgb;
  float alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
