// 石材の壁
// 段ごとにずらした石の並び、石ごとの色、目地、ノイズの凹凸陰影、ひび、下側の苔を重ね、光の帯を横切らせる。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「平らなコンクリート壁」、on = 1 が「石を積んだ壁」。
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
uniform float uOn;           // 1 = 石を積んだ壁 / 0 = 平らなコンクリート壁(比較用)
uniform float uMossAmt;  // 苔の量(0.55)
uniform float uReliefAmt;  // 凹凸の強さ(0.8)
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


vec3 shade(vec2 uv, float ph, float on, float mossAmt, float reliefAmt) {
  vec2 p = uv;
  float ang = ph * TAU;
  // 平らなコンクリート(off の姿)
  vec3 flatCol = vec3(0.42, 0.43, 0.44) * (0.92 + 0.08 * vnoise(p * 30.0));
  // 石の並び: 段ごとに半個ずらす
  float rows = 6.0;
  float row = floor(p.y * rows);
  float offset = frc(row * 0.5) * 0.5;
  vec2 g = vec2((p.x + offset / 4.0) * 4.0, p.y * rows);
  vec2 cell = floor(g);
  vec2 f = fract(g);
  float rnd = hash21(cell);
  float rnd2 = hash21(cell + vec2(23.23, 23.23));
  // 目地: 石の縁からの距離
  float edgeD = min(min(f.x, 1.0 - f.x) * 0.25, min(f.y, 1.0 - f.y) / rows);
  float mortar = 1.0 - smoothstep(0.006, 0.016, edgeD + (vnoise(p * 40.0) - 0.5) * 0.008);
  // 石の色: 1つずつ違う灰色〜茶色
  vec3 stone = mix(vec3(0.36, 0.34, 0.32), vec3(0.55, 0.50, 0.44), rnd);
  stone = mix(stone, vec3(0.45, 0.42, 0.40), rnd2 * 0.6);
  // 凹凸: ノイズの高さと、その勾配による陰影
  float hgt = fbm(p * vec2(18.0, 14.0) + rnd * 10.0);
  float hx = fbm((p + vec2(0.006, 0.0)) * vec2(18.0, 14.0) + rnd * 10.0);
  float hy = fbm((p + vec2(0.0, 0.006)) * vec2(18.0, 14.0) + rnd * 10.0);
  float shadeAmt = 0.75 + reliefAmt * ((hx - hgt) * 6.0 + (hy - hgt) * 4.0);
  stone *= clamp(shadeAmt, 0.45, 1.35);
  stone *= 0.85 + 0.30 * hgt;
  // ひび: ノイズの等高線近くを暗くする
  float crackN = abs(fbm(p * vec2(6.0, 5.0) + vec2(31.0, 31.0)) - 0.52);
  float crack = (1.0 - smoothstep(0.0, 0.012, crackN)) * (0.4 + 0.6 * rnd2);
  stone *= 1.0 - crack * 0.45;
  // 苔: 下側と目地から広がる
  float mossN = fbm(p * vec2(11.0, 9.0) + 7.0);
  float moss = mossAmt * (1.0 - smoothstep(0.05, 0.55, p.y + (mossN - 0.5) * 0.35))
    * (0.35 + 0.65 * mortar + 0.4 * mossN);
  vec3 mossCol = mix(vec3(0.10, 0.22, 0.07), vec3(0.24, 0.42, 0.14), mossN);
  vec3 col = mix(stone, vec3(0.30, 0.29, 0.27), mortar * 0.85);
  col = mix(col, mossCol, clamp(moss, 0.0, 0.9));
  // 光の帯が横切る(凹凸の陰影を際立たせる)
  float sweepX = 0.5 + 0.55 * sin(ang);
  float sweep = exp(-abs(p.x - sweepX) * 3.2);
  col *= 0.82 + 0.38 * sweep;
  flatCol *= 0.88 + 0.20 * sweep;
  return mix(flatCol, col, on);
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uMossAmt, uReliefAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
