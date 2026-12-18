// 薄い葉の透過光
// 葉の地色に葉脈の暗い線を引き、太陽の位置に近い薄い部分ほど黄緑に透かす。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「表から見た暗い葉」、on = 1 が「透けて光る葉」。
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
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 透けて光る葉 / 0 = 表から見た暗い葉(比較用)
uniform float uTransAmt;  // 透過の強さ(0.9)
uniform float uVeinAmt;  // 葉脈の濃さ(0.7)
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


vec3 shade(vec2 uv, float ph, float on, float transAmt, float veinAmt) {
  vec2 p = uv;
  float ang = ph * TAU;
  // 葉の地色: 深緑の濃淡
  float mottling = fbm(p * 9.0);
  vec3 leaf = mix(vec3(0.045, 0.16, 0.05), vec3(0.10, 0.30, 0.09), mottling);
  // 葉脈: 中央の主脈と斜めの側脈
  float mainVein = exp(-abs(p.x - 0.5) * 42.0);
  float sidePhase = abs(frc((p.y * 7.0 - abs(p.x - 0.5) * 2.6)) - 0.5);
  float sideVein = exp(-sidePhase * 26.0) * smoothstep(0.02, 0.12, abs(p.x - 0.5));
  float vein = clamp(mainVein + sideVein * 0.8, 0.0, 1.0);
  leaf *= 1.0 - vein * veinAmt * 0.45;
  // 太陽の位置(左右に揺れる)と、葉の薄さ
  vec2 sunPos = vec2(0.5 + 0.22 * sin(ang), 0.72 + 0.08 * sin(ang * 2.0));
  float sunDist = length((p - sunPos) * vec2(1.3, 1.0));
  float backlight = exp(-sunDist * 2.1);
  float thin = 1.0 - vein * 0.75;
  thin *= 0.55 + 0.45 * mottling;
  float edgeDark = smoothstep(0.0, 0.10, min(min(p.x, 1.0 - p.x), min(p.y, 1.0 - p.y)));
  thin *= 0.35 + 0.65 * edgeDark;
  // 透過光: 薄い所が黄緑に透ける
  vec3 glowCol = mix(vec3(0.35, 0.62, 0.12), vec3(0.78, 0.92, 0.35), backlight);
  vec3 col = leaf + glowCol * backlight * thin * transAmt * on * 1.15;
  // 表の光(off でも残る弱い陰影)
  col += vec3(0.05, 0.08, 0.04) * (0.5 + 0.5 * sin(ang * 2.0 + p.y * 3.0));
  // 葉脈は透けても暗く残る
  col *= 1.0 - vein * veinAmt * 0.30 * on;
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uTransAmt, uVeinAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
