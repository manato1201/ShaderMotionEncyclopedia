// VHSエフェクト
// 夕景の映像を色ごとに横へずらして引き、走査線・ノイズ・流れるトラッキング帯・下端の折れを重ねる。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「きれいな元の映像」、on = 1 が「VHSの再生画面」。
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
uniform float uOn;           // 1 = VHSの再生画面 / 0 = きれいな元の映像(比較用)
uniform float uNoiseAmt;  // ノイズの量(0.7)
uniform float uTrackingAmt;  // トラッキングの乱れ(0.8)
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


vec3 scene(vec2 p) {
  vec3 col = mix(vec3(0.98, 0.55, 0.30), vec3(0.25, 0.35, 0.65), smoothstep(0.35, 0.95, p.y));
  float sun = 1.0 - smoothstep(0.13, 0.145, length((p - vec2(0.68, 0.58)) * vec2(1.5, 1.0)));
  col = mix(col, vec3(1.0, 0.85, 0.55), sun);
  float mt1 = 0.52 - abs(p.x - 0.30) * 0.55;
  col = mix(col, vec3(0.16, 0.20, 0.34), 1.0 - smoothstep(mt1 - 0.01, mt1 + 0.01, p.y));
  float mt2 = 0.44 - abs(p.x - 0.78) * 0.45;
  col = mix(col, vec3(0.10, 0.14, 0.26), 1.0 - smoothstep(mt2 - 0.01, mt2 + 0.01, p.y));
  col = mix(col, vec3(0.08, 0.16, 0.12), 1.0 - smoothstep(0.20, 0.22, p.y));
  float house = smoothstep(0.16, 0.17, p.x) * (1.0 - smoothstep(0.30, 0.31, p.x))
    * smoothstep(0.20, 0.21, p.y) * (1.0 - smoothstep(0.33, 0.34, p.y));
  float roof = (1.0 - smoothstep(0.0, 0.012, abs(p.y - (0.40 - abs(p.x - 0.235) * 0.9))))
    * smoothstep(0.13, 0.15, p.x) * (1.0 - smoothstep(0.32, 0.34, p.x));
  col = mix(col, vec3(0.92, 0.88, 0.80), house);
  col = mix(col, vec3(0.55, 0.25, 0.18), clamp(roof, 0.0, 1.0));
  float win = smoothstep(0.205, 0.21, p.x) * (1.0 - smoothstep(0.26, 0.265, p.x))
    * smoothstep(0.24, 0.245, p.y) * (1.0 - smoothstep(0.29, 0.295, p.y));
  col = mix(col, vec3(1.0, 0.80, 0.40), win);
  return col;
}

vec3 shade(vec2 uv, float ph, float on, float noiseAmt, float trackingAmt) {
  vec2 p = uv;
  float frame = floor(ph * 30.0);
  // 行ごとの横揺れ(フレーム単位で切り替わる)
  float rowJitter = (hash21(vec2(floor(p.y * 90.0), frame)) - 0.5) * 0.006 * on;
  // トラッキング帯: 上へ流れる帯の中は大きく乱れる
  float bandY = frc(ph * 1.0 + 0.15);
  float band = exp(-abs(p.y - bandY) * 14.0) * trackingAmt * on;
  float bandShift = band * (hash21(vec2(floor(p.y * 160.0), frame + 7.0)) - 0.5) * 0.09;
  // 下端の折れ
  float fold = (1.0 - smoothstep(0.0, 0.045, p.y)) * on;
  vec2 q = p + vec2(rowJitter + bandShift + fold * 0.03, 0.0);
  // 色ずれ: 赤・緑・青を横にずらして引く
  float ca = 0.006 * on;
  vec3 col = vec3(scene(q + vec2(ca, 0.0)).x, scene(q).y, scene(q - vec2(ca, 0.0)).z);
  // 色の滲みと彩度の落ち
  float lum = dot(col, vec3(0.333, 0.334, 0.333));
  col = mix(col, vec3(lum, lum, lum), 0.18 * on);
  col = mix(col, col * vec3(1.04, 0.98, 0.94), on);
  // 走査線
  float scan = 0.88 + 0.12 * sin(p.y * 220.0 * 3.14159);
  col *= mix(1.0, scan, on);
  // ノイズ(砂嵐)
  float grain = hash21(vec2(p.x * 320.0 + frame * 17.0, p.y * 240.0 - frame * 29.0));
  col += (grain - 0.5) * 0.16 * noiseAmt * on;
  col = mix(col, vec3(grain, grain, grain), band * 0.75);
  // 下端の明るい線
  col += vec3(0.7, 0.72, 0.75) * exp(-abs(p.y - 0.012) * 160.0) * on * 0.8;
  // 再生マーク: 左上の三角と棒(色ずれの外で描く)
  float tri = smoothstep(0.055, 0.06, p.x) * (1.0 - smoothstep(0.085, 0.09, p.x))
    * (1.0 - smoothstep(0.0, 0.008, abs(p.y - 0.90) - (0.09 - p.x) * 0.9));
  float bar1 = smoothstep(0.11, 0.115, p.x) * (1.0 - smoothstep(0.125, 0.13, p.x))
    * smoothstep(0.865, 0.87, p.y) * (1.0 - smoothstep(0.93, 0.935, p.y));
  col = mix(col, vec3(0.95, 0.96, 0.97), clamp(tri + bar1, 0.0, 1.0) * on * 0.9);
  // 四隅の暗さ
  float vig = 1.0 - 0.35 * on * pow(length((p - 0.5) * vec2(1.3, 1.0)), 2.4);
  col *= vig;
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uNoiseAmt, uTrackingAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
