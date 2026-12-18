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


vec3 shade(vec2 uv, float ph, float on, float blastSize, float smokeAmt) {
  vec2 p = uv;
  float ang = ph * TAU;
  // 静かな置き場: 空、遠くの丘、地面
  vec3 col = mix(vec3(0.16, 0.14, 0.12), vec3(0.35, 0.42, 0.55), smoothstep(0.25, 0.95, p.y));
  float hill = 0.34 + 0.05 * vnoise(vec2(p.x * 4.0, 1.0));
  col = mix(col, vec3(0.13, 0.16, 0.15), 1.0 - smoothstep(hill - 0.01, hill + 0.01, p.y));
  col = mix(col, vec3(0.20, 0.17, 0.14), 1.0 - smoothstep(0.24, 0.26, p.y));
  col += vec3(0.9, 0.75, 0.5) * exp(-length(p - vec2(0.82, 0.82)) * 5.0) * 0.5;
  // 爆発の時間配分: ph 0.08 で閃光、火球は膨らんで冷め、煙が残って消える
  float age = clamp((ph - 0.08) / 0.80, 0.0, 1.0);
  float alive = on * smoothstep(0.06, 0.09, ph) * (1.0 - smoothstep(0.90, 0.99, ph));
  vec2 center = vec2(0.5, 0.30 + age * 0.34);
  float grow = 1.0 - exp(-age * 5.0);
  float radius = blastSize * 0.34 * grow;
  vec2 q = (p - center) * vec2(1.55, 1.0);
  float d = length(q);
  float wobble = fbm(p * 7.0 + vec2(0.0, -ph * 3.0)) - 0.5;
  float edge = radius * (1.0 + wobble * 0.55);
  // 火球: 中心ほど熱く、時間で冷める
  float heat = clamp(1.0 - d / max(edge, 0.001), 0.0, 1.0);
  float temp = heat * (1.0 - age * 0.75);
  vec3 fireCol = mix(vec3(0.25, 0.05, 0.02), vec3(0.95, 0.30, 0.05), smoothstep(0.05, 0.45, temp));
  fireCol = mix(fireCol, vec3(1.0, 0.72, 0.25), smoothstep(0.45, 0.75, temp));
  fireCol = mix(fireCol, vec3(1.0, 0.97, 0.90), smoothstep(0.75, 0.98, temp));
  float fireMask = (1.0 - smoothstep(edge * 0.92, edge * 1.05, d)) * alive;
  col = mix(col, fireCol * 1.6, fireMask);
  // 煙: 火球の上に広がる灰色の雲
  vec2 sq = (p - vec2(0.5, 0.42 + age * 0.30)) * vec2(1.35, 1.0);
  float smokeR = blastSize * (0.20 + age * 0.38);
  float smokeN = fbm(p * 6.0 + vec2(ph * 1.0, -age * 2.0));
  float smokeMask = (1.0 - smoothstep(smokeR * 0.55, smokeR, length(sq) * (1.15 - smokeN * 0.5)))
    * smokeAmt * alive * smoothstep(0.10, 0.45, age);
  vec3 smokeCol = mix(vec3(0.16, 0.15, 0.15), vec3(0.42, 0.40, 0.39), smokeN);
  smokeCol += vec3(0.55, 0.22, 0.05) * heat * (1.0 - age) * 0.6;
  col = mix(col, smokeCol, clamp(smokeMask, 0.0, 0.92));
  // 閃光: 最初の一瞬だけ画面全体が白く飛ぶ
  float flash = exp(-abs(ph - 0.085) * 60.0) * on;
  col += vec3(1.0, 0.95, 0.85) * flash * 1.4;
  // 衝撃波: 地面を走る楕円の輪
  float waveR = age * 0.85;
  vec2 wq = (p - vec2(0.5, 0.25)) * vec2(1.0, 3.2);
  float wave = exp(-abs(length(wq) - waveR) * 34.0) * (1.0 - age) * alive;
  col += vec3(0.85, 0.78, 0.66) * wave * 0.7;
  // 飛び散る破片の点
  float fi = 0.0;
  for (int i = 0; i < 14; i++) {
    fi += 1.0;
    float a = hash21(vec2(fi * 3.1, 9.0)) * TAU;
    float speed = 0.25 + 0.45 * hash21(vec2(fi * 5.7, 4.0));
    vec2 pos = vec2(0.5, 0.30) + vec2(cos(a) * speed * age * 1.2,
      sin(a) * speed * age * 0.8 + age * 0.35 - age * age * 0.55);
    float shard = exp(-length((p - pos) * vec2(1.5, 1.0)) * 90.0);
    col += vec3(1.0, 0.55, 0.20) * shard * alive * (1.0 - age * 0.7) * 1.2;
  }
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uBlastSize, uSmokeAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
