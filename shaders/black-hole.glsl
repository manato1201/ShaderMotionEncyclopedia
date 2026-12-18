// ブラックホール
// 星空を中心へ引き込む歪み、回転する筋を持つ降着円盤(向こう側は上下の弧)、黒い円と縁の光の輪を重ねる。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「ただの星空」、on = 1 が「円盤をまとったブラックホール」。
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
uniform float uLoop;         // ループ秒数(10)
uniform float uOn;           // 1 = 円盤をまとったブラックホール / 0 = ただの星空(比較用)
uniform float uDiskGlow;  // 円盤の明るさ(1.5)
uniform float uHoleRadius;  // 黒い円の半径(0.16)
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


vec3 shade(vec2 uv, float ph, float on, float diskGlow, float holeRadius) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float ang = ph * TAU;
  float r = length(p);
  // 星空(中心へ引き込む歪みを掛けた座標で引く)
  vec2 sp = p * (1.0 + on * 0.55 * exp(-r * 3.2));
  vec2 g = sp * 34.0;
  vec2 cell = floor(g);
  vec2 f = fract(g) - vec2(0.5, 0.5);
  float rnd = hash21(cell);
  vec2 offs = vec2(hash21(cell + vec2(13.13, 13.13)), hash21(cell + vec2(41.41, 41.41))) - vec2(0.5, 0.5);
  float sd = length(f - offs * 0.6);
  float star = exp(-sd * 9.0) * (rnd >= 0.90 ? 1.0 : 0.0) * (0.4 + 0.6 * fract(rnd * 5.7));
  vec3 col = vec3(0.008, 0.010, 0.022) + vec3(0.05, 0.04, 0.10) * fbm(p * 2.2 + 4.0);
  col += vec3(0.85, 0.90, 1.0) * star * 0.8;
  // 円盤: 楕円座標で半径を測る。向こう側は上下の弧として別に描く
  float tilt = 0.30;
  vec2 q = vec2(p.x, p.y / tilt);
  float qr = length(q);
  float qa = atan(q.y, q.x);
  float streak = 0.55 + 0.45 * sin(qa * 3.0 + log(max(qr, 0.05)) * 14.0 - ang * 2.0
    + 2.2 * vnoise(vec2(qa * 2.0, qr * 9.0 - ph * 4.0)));
  float diskBand = smoothstep(holeRadius * 1.25, holeRadius * 2.1, qr)
    * (1.0 - smoothstep(0.62, 0.95, qr));
  float doppler = 0.55 + 0.75 * clamp(-p.x * 1.6, -0.6, 1.0);
  vec3 diskCol = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.82, 0.55),
    clamp(1.4 - qr * 1.5, 0.0, 1.0));
  float disk = diskBand * streak * doppler;
  // 向こう側の弧: 黒い円の上下に回り込む
  vec2 q2 = vec2(p.x, (abs(p.y) - holeRadius * 0.92) / 0.55);
  float qr2 = length(q2);
  float arcBand = smoothstep(holeRadius * 1.05, holeRadius * 1.7, qr2)
    * (1.0 - smoothstep(0.55, 0.85, qr2));
  float arcStreak = 0.6 + 0.4 * sin(atan(q2.y, q2.x) * 3.0 + log(max(qr2, 0.05)) * 12.0 - ang * 2.0);
  float arc = arcBand * arcStreak * (0.5 + 0.5 * doppler);
  col += diskCol * (disk + arc * 0.85) * diskGlow * on;
  // ジェット: 上下へ細く伸びる淡い光
  float jet = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 2.6) * (0.7 + 0.3 * sin(ang * 3.0));
  col += vec3(0.35, 0.55, 1.0) * jet * 0.35 * on;
  // 黒い円と縁の光の輪(最後に上書き)
  float hole = 1.0 - smoothstep(holeRadius * 0.98, holeRadius * 1.02, r);
  col = mix(col, vec3(0.0, 0.0, 0.0), hole * on);
  float ring = exp(-abs(r - holeRadius * 1.08) * 90.0);
  col += vec3(1.0, 0.75, 0.45) * ring * 0.9 * on;
  // 手前側の円盤は黒い円を横切る(下半分をもう一度重ねる)
  float front = disk * (p.y <= 0.0 ? 1.0 : 0.0) * smoothstep(holeRadius * 0.7, holeRadius * 1.1, abs(p.x) + abs(p.y) * 2.0);
  col += diskCol * front * diskGlow * on * 0.9;
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uDiskGlow, uHoleRadius);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
