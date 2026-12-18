// ブレンドスペース
// 速度に合わせて歩幅と腕の振りと傾きが増える走り手の影絵と、流れる地面の縞を描く。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「速度で切り替わる動き」、on = 1 が「滑らかに混ざる動き」。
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
uniform float uLoop;         // ループ秒数(8) // @default 8
uniform float uOn;           // 1 = 滑らかに混ざる動き / 0 = 速度で切り替わる動き(比較用) // @default 1
uniform float uMaxSpeed;  // 最高速度(m/s)(3.2) // @default 3.2
uniform float uBlendWidth;  // 混ぜ幅(0.9) // @default 0.9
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


vec3 shade(vec2 uv, float ph, float on, float maxSpeed, float blendWidth) {
  vec2 p = uv;
  float speedN = 0.5 - 0.5 * cos(ph * TAU);
  float speed = speedN * maxSpeed;
  float quantized = speedN < 0.28 ? 0.0 : (speedN < 0.72 ? 0.45 : 1.0);
  float blendN = mix(quantized, speedN, on);
  float stride = blendN * 0.16;
  float lean = blendN * 0.10;
  float gait = ph * 8.0 * TAU - 1.1 * sin(ph * TAU) * 3.0;
  vec3 col = mix(vec3(0.13, 0.15, 0.20), vec3(0.30, 0.38, 0.48), p.y);
  col = mix(col, vec3(0.20, 0.19, 0.17), 1.0 - smoothstep(0.16, 0.18, p.y));
  // 流れる地面の縞(距離と同期)
  float dist = ph * 12.8 - 2.04 * sin(ph * TAU);
  float stripe = smoothstep(0.42, 0.5, frc((p.x * 6.0 + dist * 0.55)));
  col = mix(col, vec3(0.42, 0.40, 0.36), stripe * (1.0 - smoothstep(0.16, 0.18, p.y)) * 0.7);
  // 走り手
  float bob = abs(sin(gait)) * blendN * 0.035;
  vec2 hip = vec2(0.5, 0.42 + bob);
  vec2 shoulder = hip + vec2(lean, 0.26);
  vec3 suit = vec3(0.85, 0.48, 0.22);
  float legSwing = sin(gait) * stride;
  float legSwing2 = sin(gait + 3.14159) * stride;
  float shape = capsule(p, hip, shoulder, 0.052);
  shape = min(shape, circle(p, shoulder + vec2(lean * 0.4, 0.11), 0.058));
  shape = min(shape, capsule(p, hip, hip + vec2(legSwing, -0.24), 0.040));
  shape = min(shape, capsule(p, hip, hip + vec2(legSwing2, -0.24), 0.040));
  shape = min(shape, capsule(p, shoulder, shoulder + vec2(-legSwing * 0.9, -0.20), 0.034));
  shape = min(shape, capsule(p, shoulder, shoulder + vec2(-legSwing2 * 0.9, -0.20), 0.034));
  col = mix(col, suit, 1.0 - smoothstep(0.0, 0.006, shape));
  // 速度の目安: 後ろへ流れる風の線
  float wind = 0.0;
  float fi = 0.0;
  for (int i = 0; i < 6; i++) {
    fi += 1.0;
    float wy = 0.30 + fi * 0.09;
    float wx = frc(p.x * 1.4 + dist * 0.35 + fi * 0.37);
    wind += exp(-abs(p.y - wy) * 90.0) * smoothstep(0.0, 0.25, wx) * (1.0 - smoothstep(0.25, 0.55, wx));
  }
  col += vec3(0.75, 0.82, 0.90) * wind * blendN * blendWidth * 0.35;
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uMaxSpeed, uBlendWidth);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
