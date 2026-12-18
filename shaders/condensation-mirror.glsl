// 鏡の結露
// 映り込み(窓の明かりと人影)の上に、ノイズの濃淡を持つ曇りと格子状の水滴を重ね、動く拭き跡の帯で曇りを消す。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「拭きたての鏡」、on = 1 が「曇って水滴のついた鏡」。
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
uniform float uOn;           // 1 = 曇って水滴のついた鏡 / 0 = 拭きたての鏡(比較用)
uniform float uFogAmt;  // 曇りの濃さ(0.85)
uniform float uDropAmt;  // 水滴の多さ(0.7)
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


vec3 shade(vec2 uv, float ph, float on, float fogAmt, float dropAmt) {
  vec2 p = uv;
  float ang = ph * TAU;
  // 映り込み: 部屋の壁、窓の明かり、人影
  vec3 refl = mix(vec3(0.10, 0.13, 0.16), vec3(0.22, 0.27, 0.31), p.y);
  float win = smoothstep(0.10, 0.16, p.x) * (1.0 - smoothstep(0.38, 0.44, p.x))
    * smoothstep(0.48, 0.54, p.y) * (1.0 - smoothstep(0.86, 0.92, p.y));
  refl += vec3(0.55, 0.62, 0.66) * win;
  float winBar = (1.0 - smoothstep(0.004, 0.012, abs(p.x - 0.27)))
    + (1.0 - smoothstep(0.004, 0.012, abs(p.y - 0.70)));
  refl -= vec3(0.18, 0.20, 0.22) * clamp(winBar, 0.0, 1.0) * win;
  float head = 1.0 - smoothstep(0.085, 0.105, length((p - vec2(0.66, 0.66)) * vec2(1.25, 1.0)));
  float body = 1.0 - smoothstep(0.16, 0.20, length((p - vec2(0.66, 0.22)) * vec2(1.15, 0.62)));
  refl = mix(refl, vec3(0.16, 0.15, 0.17), clamp(head + body, 0.0, 1.0) * 0.85);
  refl += vec3(0.20, 0.16, 0.10) * exp(-length(p - vec2(0.88, 0.82)) * 4.5);
  // 曇り: ノイズの濃淡と下側の溜まり
  float fogN = 0.55 + 0.45 * fbm(p * vec2(5.0, 4.0) + vec2(sin(ang) * 0.15, 0.0));
  float fog = fogAmt * on * fogN * (1.15 - 0.45 * p.y);
  // 拭き跡: 左右へ往復する帯で曇りを消す
  float wipeX = 0.5 + 0.34 * sin(ang);
  float wipeD = abs(p.x - wipeX + 0.03 * sin(p.y * 9.0 + ang));
  float clearBand = 1.0 - smoothstep(0.07, 0.16, wipeD);
  fog *= 1.0 - clearBand * 0.92;
  vec3 col = mix(refl, vec3(0.72, 0.78, 0.82), clamp(fog, 0.0, 0.94));
  // 拭き跡の縁に寄った水の明るい線
  float rim = exp(-abs(wipeD - 0.13) * 55.0) * on;
  col += vec3(0.10, 0.12, 0.13) * rim;
  // 水滴: 格子ごとに 1 つ、位置と大きさはハッシュ
  vec2 g = p * vec2(46.0, 34.0);
  vec2 cell = floor(g);
  vec2 f = fract(g) - vec2(0.5, 0.5);
  float rnd = hash21(cell);
  vec2 offs = vec2(hash21(cell + vec2(19.19, 19.19)), hash21(cell + vec2(47.47, 47.47))) - vec2(0.5, 0.5);
  float dd = length(f - offs * 0.55);
  float drop = (1.0 - smoothstep(0.05, 0.16, dd)) * (rnd >= 1.0 - dropAmt * 0.75 ? 1.0 : 0.0);
  float sparkle = exp(-dd * 14.0) * drop;
  col = mix(col, refl * 1.25 + vec3(0.08, 0.09, 0.10), drop * on * (1.0 - clearBand) * 0.8);
  col += vec3(0.35, 0.40, 0.44) * sparkle * on * (1.0 - clearBand);
  // 垂れる水の筋を数本
  float streak = 0.0;
  float fi = 0.0;
  for (int i = 0; i < 5; i++) {
    fi += 1.0;
    float sx = 0.14 + 0.18 * fi + 0.05 * hash21(vec2(fi * 7.0, 3.0));
    float headY = 0.92 - frc(ph * 1.0 + hash21(vec2(fi * 3.0, 8.0))) * 0.75;
    float line = exp(-abs(p.x - sx) * 160.0) * smoothstep(headY, headY + 0.03, p.y)
      * (1.0 - smoothstep(headY + 0.20, headY + 0.34, p.y));
    streak += line;
  }
  col = mix(col, refl * 1.2 + vec3(0.06, 0.07, 0.08), clamp(streak, 0.0, 1.0) * on * 0.65);
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uFogAmt, uDropAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
