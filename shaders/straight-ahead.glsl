// ストレート・アヘッド
// 丘を跳ねて進む丸い生き物と、その残像、潰れと伸びを描く。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「決めたポーズの間を埋める」、on = 1 が「1コマずつ描き進める」。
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
uniform float uOn;           // 1 = 1コマずつ描き進める / 0 = 決めたポーズの間を埋める(比較用) // @default 1
uniform float uHopHeight;  // 跳ねの高さ(0.55) // @default 0.55
uniform float uJitterAmt;  // 手描きの揺らぎ(1.0) // @default 1.0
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


vec3 shade(vec2 uv, float ph, float on, float hopHeight, float jitterAmt) {
  vec2 p = uv;
  vec3 col = mix(vec3(0.55, 0.72, 0.85), vec3(0.85, 0.90, 0.92), p.y);
  col += vec3(0.95, 0.85, 0.55) * exp(-length(p - vec2(0.84, 0.84)) * 4.5) * 0.8;
  float hill = 0.24 + 0.05 * sin(p.x * 9.0);
  col = mix(col, vec3(0.35, 0.58, 0.30), 1.0 - smoothstep(hill - 0.01, hill + 0.01, p.y));
  col = mix(col, vec3(0.25, 0.46, 0.22), 1.0 - smoothstep(0.15, 0.17, p.y));
  // 生き物の位置: 行って戻る。跳ねは6回
  float travel = ph < 0.5 ? ph * 2.0 : 2.0 - ph * 2.0;
  float frame = floor(ph * 72.0);
  float jitter = (hash21(vec2(frame, 3.0)) - 0.5) * 0.02 * jitterAmt * on;
  float cx = mix(0.16, 0.84, travel) + jitter;
  float hopPh = frc(travel * 6.0);
  float hopY = sin(hopPh * 3.14159) * hopHeight * 0.42;
  float squash = 1.0 + (hopY < 0.02 ? -0.28 : hopY * 0.55) * (0.4 + 0.6 * on);
  float cy = 0.24 + hopY;
  // 残像(2コマ前と1コマ前)
  for (int i = 0; i < 2; i++) {
    float fi = 0.0;
    fi += 1.0;
    float back = fi * 0.035 * (ph < 0.5 ? 1.0 : -1.0);
    float ghost = circle(p, vec2(cx - back, cy - fi * 0.012), 0.085);
    col = mix(col, vec3(0.95, 0.65, 0.35), (1.0 - smoothstep(0.0, 0.006, ghost)) * (0.30 - fi * 0.10) * on);
  }
  // 本体: 潰れと伸びのある丸い体、耳、目
  vec2 q = (p - vec2(cx, cy)) * vec2(1.0 / max(2.0 - squash, 0.4), 1.0 / max(squash, 0.4));
  float bodyD = length(q) - 0.085;
  col = mix(col, vec3(0.96, 0.62, 0.30), 1.0 - smoothstep(0.0, 0.006, bodyD));
  float earLag = sin(ph * TAU * 6.0 - 1.2) * 0.03 * (0.4 + 0.6 * on);
  float ear = min(circle(p, vec2(cx - 0.055 + earLag, cy + 0.10 * squash), 0.032),
    circle(p, vec2(cx + 0.055 + earLag, cy + 0.10 * squash), 0.032));
  col = mix(col, vec3(0.90, 0.52, 0.24), 1.0 - smoothstep(0.0, 0.005, ear));
  float eye = min(circle(p, vec2(cx - 0.032, cy + 0.02), 0.011),
    circle(p, vec2(cx + 0.032, cy + 0.02), 0.011));
  col = mix(col, vec3(0.10, 0.08, 0.08), 1.0 - smoothstep(0.0, 0.004, eye));
  float cheek = min(circle(p, vec2(cx - 0.055, cy - 0.025), 0.016),
    circle(p, vec2(cx + 0.055, cy - 0.025), 0.016));
  col = mix(col, vec3(0.98, 0.55, 0.45), (1.0 - smoothstep(0.0, 0.008, cheek)) * 0.7);
  // 足元の影
  float shadow = exp(-length((p - vec2(cx, 0.17)) * vec2(2.6, 9.0)) * 2.2);
  col *= 1.0 - shadow * 0.28 * (1.0 - hopY * 1.2);
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uHopHeight, uJitterAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
