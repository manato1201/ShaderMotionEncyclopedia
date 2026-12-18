// 布の伸び方向(縦糸・横糸・バイアス)(GLSL)
// 縦糸・横糸・バイアスでコンプライアンス(伸びやすさ)を変え、斜め荷重で剪断と横収縮が出る異方性変形の芯。
// uv が入力(場所・深度・反復回数など項目ごとに意味を持つ)、uOn=0 が比較の off。
// 位相 ph=fract(uTime/uLoop) で進み、係数は整数周期なのでループの頭と尻が一致する。
//== common ==

const float TAU = 6.28318530718;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise2(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm2(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}

//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.16, 0.42, 0.48
uniform vec3 uColorB; // @default 0.35, 0.75, 0.72
uniform vec3 uColorC; // @default 0.98, 0.80, 0.35
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vUv = uv;
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float ph = fract(uTime / uLoop);
  float on = uOn;
  float amt = uAmount;
  vec3 colA = uColorA; vec3 colB = uColorB; vec3 colC = uColorC;
  float value = 0.0; vec3 col = colA; vec3 disp = vec3(0.0);
  float load = amt * (0.5 + 0.5 * sin(TAU * ph));            // 重りの荷重 0..1
  float epsWarp = load / 8.0;                                // 縦糸方向: 硬い
  float epsBias = load / 1.5;                                // バイアス(斜め): 柔らかい
  float shear = (epsBias - epsWarp) * 0.9;                   // 伸びの差が剪断になる
  float hang = 1.0 - uv.y;                                   // 裾ほど大きく動く
  disp.x = shear * hang * on;                                // on: 菱形に歪む
  disp.x -= (uv.x - 0.5) * 0.12 * load * on;                 // 横収縮 12%
  disp.y = -load * 0.18 * hang;                              // off も同じだけ下がる(等方)
  float threadX = smoothstep(0.40, 0.50, abs(fract(uv.x * 24.0) - 0.5));
  float threadY = smoothstep(0.40, 0.50, abs(fract(uv.y * 24.0) - 0.5));
  col = mix(colA, colB, max(threadX, threadY) * 0.7);        // 縦糸・横糸の格子
  col = mix(col, colC, clamp(shear, 0.0, 1.0) * 0.5);
  value = shear * on + load * 0.1;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.16, 0.42, 0.48
uniform vec3 uColorB; // @default 0.35, 0.75, 0.72
uniform vec3 uColorC; // @default 0.98, 0.80, 0.35
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float ph = fract(uTime / uLoop);
  float on = uOn;
  float amt = uAmount;
  vec3 colA = uColorA; vec3 colB = uColorB; vec3 colC = uColorC;
  float value = 0.0; vec3 col = colA; vec3 disp = vec3(0.0);
  float load = amt * (0.5 + 0.5 * sin(TAU * ph));            // 重りの荷重 0..1
  float epsWarp = load / 8.0;                                // 縦糸方向: 硬い
  float epsBias = load / 1.5;                                // バイアス(斜め): 柔らかい
  float shear = (epsBias - epsWarp) * 0.9;                   // 伸びの差が剪断になる
  float hang = 1.0 - uv.y;                                   // 裾ほど大きく動く
  disp.x = shear * hang * on;                                // on: 菱形に歪む
  disp.x -= (uv.x - 0.5) * 0.12 * load * on;                 // 横収縮 12%
  disp.y = -load * 0.18 * hang;                              // off も同じだけ下がる(等方)
  float threadX = smoothstep(0.40, 0.50, abs(fract(uv.x * 24.0) - 0.5));
  float threadY = smoothstep(0.40, 0.50, abs(fract(uv.y * 24.0) - 0.5));
  col = mix(colA, colB, max(threadX, threadY) * 0.7);        // 縦糸・横糸の格子
  col = mix(col, colC, clamp(shear, 0.0, 1.0) * 0.5);
  value = shear * on + load * 0.1;
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
