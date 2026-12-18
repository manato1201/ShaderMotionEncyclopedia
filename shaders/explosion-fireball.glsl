// 爆発の火球
// 閃光、ノイズで崩れる輪郭の火球(白から赤へ冷める)、立ち上がる煙、地面の衝撃波を時間配分で重ねる。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「爆発前の静かな置き場」、on = 1 が「膨らむ火球と煙」。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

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
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 膨らむ火球と煙 / 0 = 爆発前の静かな置き場(比較用)
uniform float uBlastSize;  // 火球の大きさ(1.0)
uniform float uSmokeAmt;  // 煙の濃さ(0.8)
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
float frc(float x) { return x - floor(x); }
float hash21(vec2 p) {
  vec2 q = fract(p * vec2(123.34, 345.45));
  float d = dot(q, q + vec2(34.345, 34.345));
  q += vec2(d, d);
  return fract(q.x * q.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (vec2(3.0, 3.0) - f * 2.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
float capsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float circle(vec2 p, vec2 c, float r) { return length(p - c) - r; }


float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.37, 0.73));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}

// 丸みのある房が重なる形(谷の鋭いノイズ)
float billow(vec3 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 4; i++) {
    v += a * abs(vnoise3(p) * 2.0 - 1.0);
    // 軸をひねって升目の角が出ないようにする
    p = vec3(0.8 * p.x - 0.6 * p.y, 0.6 * p.x + 0.8 * p.y, p.z);
    p = vec3(p.x, 0.8 * p.y - 0.6 * p.z, 0.6 * p.y + 0.8 * p.z);
    p = p * 2.07 + vec3(7.1, 3.3, 5.9);
    a *= 0.5;
  }
  return v;
}

// 煙の塊の濃さ。q は火球の中心からの位置(板の高さを 1 とする)
float densityAt(vec3 q, float radius, float age) {
  float n = billow(q / max(radius, 0.05) * 1.9 - vec3(0.0, age * 2.2, 0.0));
  float d = length(q * vec3(1.0, 1.12, 1.0)) - radius * (0.55 + n * 0.85);
  return smoothstep(0.05, -0.08, d);
}

// 温度の色: 黒 → 赤 → 橙 → 黄白
vec3 fireColor(float t) {
  vec3 c = mix(vec3(0.02, 0.0, 0.0), vec3(0.75, 0.09, 0.01), smoothstep(0.08, 0.35, t));
  c = mix(c, vec3(1.0, 0.42, 0.04), smoothstep(0.35, 0.6, t));
  c = mix(c, vec3(1.0, 0.86, 0.45), smoothstep(0.6, 0.82, t));
  return mix(c, vec3(1.0, 0.98, 0.92), smoothstep(0.85, 1.0, t));
}

// 色(乗算済み)と不透明度を返す。背景は描かない
vec4 shade(vec2 uv, float ph, float on, float blastSize, float smokeAmt) {
  // 爆発の時間配分: ph 0.08 で閃光、火球は膨らんで冷め、煙が残って消える
  float age = clamp((ph - 0.08) / 0.80, 0.0, 1.0);
  float alive = on * smoothstep(0.06, 0.09, ph) * (1.0 - smoothstep(0.90, 0.99, ph));
  vec2 p = (uv - vec2(0.5, 0.0)) * vec2(1.783, 1.0); // 板の縦横比
  float grow = 1.0 - exp(-age * 7.0);
  float radius = blastSize * (0.05 + 0.25 * grow + 0.05 * age);
  vec3 center = vec3(0.0, 0.30 + age * 0.30, 0.0);
  float fade = 1.0 - smoothstep(0.55, 1.0, age);
  float thick = mix(1.0, smokeAmt, smoothstep(0.25, 0.65, age));

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  if (alive > 0.001 && length(p - center.xy) < radius * 1.5) {
    float depth = radius * 1.4;
    float dz = depth * 2.0 / 34.0;
    for (int i = 0; i < 34; i++) {
      vec3 q = vec3(p - center.xy, depth - (float(i) + 0.5) * dz);
      float den = densityAt(q, radius, age) * alive * fade * thick;
      if (den < 0.01) continue;
      float a = 1.0 - exp(-den * dz * 26.0);
      // 熱: 中心と雑音の谷ほど熱く、時間で冷める
      float core = 1.0 - clamp(length(q) / radius, 0.0, 1.0);
      float vein = billow(q / max(radius, 0.05) * 3.4 + vec3(0.0, -age * 3.0, 4.0));
      float temp = clamp((core * 1.25 + vein * 0.85) * (1.0 - smoothstep(0.02, 0.75, age) * 0.92) + (1.0 - age) * 0.12, 0.0, 1.0);
      // 上からの光で煙の陰影を作る
      float lit = clamp((den - densityAt(q + vec3(-0.05, 0.07, 0.03), radius, age) * alive * fade * thick) * 1.2 + 0.35, 0.0, 1.0);
      vec3 smoke = mix(vec3(0.035, 0.03, 0.03), vec3(0.23, 0.205, 0.19), lit);
      smoke += vec3(0.5, 0.17, 0.03) * core * (1.0 - age);
      vec3 sample3 = mix(smoke, fireColor(temp) * 2.1, smoothstep(0.18, 0.42, temp));
      col += (1.0 - alpha) * a * sample3;
      alpha += (1.0 - alpha) * a;
      if (alpha > 0.97) break;
    }
  }
  // 地面を走る衝撃波の輪
  float waveR = age * 0.95;
  float wave = exp(-abs(length((p - vec2(0.0, 0.2)) * vec2(1.0, 4.2)) - waveR) * 30.0) * pow(1.0 - age, 2.0) * alive;
  col += vec3(0.9, 0.8, 0.66) * wave * 0.55;
  // 尾を引いて飛ぶ破片
  for (int i = 0; i < 26; i++) {
    float fi = float(i) + 1.0;
    float a = hash21(vec2(fi * 3.1, 9.0)) * TAU;
    float speed = 0.35 + 0.55 * hash21(vec2(fi * 5.7, 4.0));
    vec2 head = vec2(0.0, 0.30) + vec2(cos(a) * speed * age * 1.1, sin(a) * speed * age * 0.85 + age * 0.25 - age * age * 0.55);
    vec2 vel = vec2(cos(a) * speed * 1.1, sin(a) * speed * 0.85 + 0.25 - age * 1.1);
    float len = 0.02 + 0.07 * (1.0 - age);
    float d = capsule(p, head, head - normalize(vel) * len, 0.0008);
    float glow = exp(-max(d, 0.0) * 260.0) * alive * pow(1.0 - age, 1.4) * step(0.04, age);
    col += vec3(1.0, 0.55, 0.18) * glow * 1.5;
  }
  // 閃光: 最初の一瞬だけ白く飛ぶ
  float flash = exp(-abs(ph - 0.085) * 60.0) * on * exp(-length(p - vec2(0.0, 0.32)) * 3.5);
  col += vec3(1.0, 0.95, 0.85) * flash * 2.2;
  return vec4(col, alpha);
}

void main() {
  float ph = frc(uTime / uLoop);
  vec4 c = shade(vUv, ph, uOn, uBlastSize, uSmokeAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  gl_FragColor = vec4(mix(c.rgb, uFogColor * c.a, fog * 0.35), c.a);
}
