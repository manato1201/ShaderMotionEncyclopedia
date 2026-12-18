// ファストモーション
// 走り手と時計と流れる景色が、同じ倍率で速く進む様子を描く。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「通常の速さ」、on = 1 が「4倍速の世界」。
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
uniform float uLoop;         // ループ秒数(6) // @default 6
uniform float uOn;           // 1 = 4倍速の世界 / 0 = 通常の速さ(比較用) // @default 1
uniform float uSpeedScale;  // 速さの倍率(4.0) // @default 4.0
uniform float uGhostAmt;  // 残像の強さ(0.7) // @default 0.7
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


vec3 shade(vec2 uv, float ph, float on, float speedScale, float ghostAmt) {
  vec2 p = uv;
  float scale = mix(1.0, speedScale, on);
  vec3 col = mix(vec3(0.16, 0.18, 0.24), vec3(0.36, 0.44, 0.56), p.y);
  col = mix(col, vec3(0.22, 0.20, 0.18), 1.0 - smoothstep(0.16, 0.18, p.y));
  // 流れる柱
  float flow = ph * 3.0 * scale;
  float pillar = smoothstep(0.06, 0.09, frc(p.x * 3.0 + flow)) * (1.0 - smoothstep(0.16, 0.20, frc(p.x * 3.0 + flow)));
  col = mix(col, vec3(0.28, 0.30, 0.36), pillar * smoothstep(0.16, 0.20, p.y) * 0.8);
  // 時計(右上): 針も同じ倍率で回る
  vec2 clockC = vec2(0.82, 0.76);
  float clockD = length((p - clockC) * vec2(1.5, 1.0));
  col = mix(col, vec3(0.92, 0.90, 0.85), 1.0 - smoothstep(0.105, 0.115, clockD));
  col = mix(col, vec3(0.20, 0.20, 0.24), (1.0 - smoothstep(0.115, 0.125, clockD)) * smoothstep(0.105, 0.115, clockD));
  float minuteAng = -ph * TAU * scale + 1.5708;
  float hourAng = -ph * TAU * scale / 12.0 + 1.5708;
  vec2 minuteTip = clockC + vec2(cos(minuteAng) * 0.055, sin(minuteAng) * 0.085);
  vec2 hourTip = clockC + vec2(cos(hourAng) * 0.036, sin(hourAng) * 0.055);
  float hands = min(capsule(p, clockC, minuteTip, 0.006), capsule(p, clockC, hourTip, 0.008));
  col = mix(col, vec3(0.12, 0.12, 0.16), 1.0 - smoothstep(0.0, 0.004, hands));
  // 走り手と残像
  float gait = ph * TAU * 3.0 * scale;
  float fi = 0.0;
  for (int i = 0; i < 3; i++) {
    float back = fi * 0.045;
    float g = gait - fi * 0.85;
    float bob = abs(sin(g)) * 0.03;
    vec2 hip = vec2(0.44 - back, 0.42 + bob);
    vec2 shoulder = hip + vec2(0.07, 0.25);
    float swing = sin(g) * 0.15;
    float shape = capsule(p, hip, shoulder, 0.052);
    shape = min(shape, circle(p, shoulder + vec2(0.03, 0.11), 0.058));
    shape = min(shape, capsule(p, hip, hip + vec2(swing, -0.24), 0.040));
    shape = min(shape, capsule(p, hip, hip + vec2(-swing, -0.24), 0.040));
    shape = min(shape, capsule(p, shoulder, shoulder + vec2(-swing * 0.9, -0.20), 0.034));
    shape = min(shape, capsule(p, shoulder, shoulder + vec2(swing * 0.9, -0.20), 0.034));
    float alpha = fi < 0.5 ? 1.0 : ghostAmt * on * (0.34 - fi * 0.11);
    col = mix(col, vec3(0.25, 0.55, 0.85), (1.0 - smoothstep(0.0, 0.006, shape)) * alpha);
    fi += 1.0;
  }
  // 風の線
  float wind = 0.0;
  float fj = 0.0;
  for (int j = 0; j < 5; j++) {
    fj += 1.0;
    float wy = 0.28 + fj * 0.11;
    float wx = frc(p.x * 1.2 + flow * 0.8 + fj * 0.41);
    wind += exp(-abs(p.y - wy) * 110.0) * smoothstep(0.0, 0.2, wx) * (1.0 - smoothstep(0.2, 0.5, wx));
  }
  col += vec3(0.85, 0.90, 0.95) * wind * on * 0.4;
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uSpeedScale, uGhostAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
