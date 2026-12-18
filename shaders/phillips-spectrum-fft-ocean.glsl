// FFT海洋の波面(GLSL)
// PhillipsスペクトルP(k)で波数成分の振幅を決め、逆変換の和で波面を作るFFT海洋の芯。成分ごとの振幅が風速・風向で決まる。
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
uniform float uLoop; // @default 10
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
  vec2 windDir = normalize(vec2(1.0, 0.35));
  float windSpeed = 14.0 * amt;
  float L = windSpeed * windSpeed / 9.8;                     // 最大波の尺度
  float h = 0.0; float ampSum = 0.0;
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float ang = hash21(vec2(fi, 3.7)) * TAU;
    float kMag = 0.35 + hash21(vec2(fi, 9.1)) * 3.4;         // 波数
    vec2 k = vec2(cos(ang), sin(ang)) * kMag;
    float align = dot(normalize(k), windDir);
    float spectrum = exp(-1.0 / (kMag * L * 0.08)) / pow(kMag, 4.0)
                   * align * align;                          // Phillips P(k)
    float amp = sqrt(max(spectrum, 0.0)) * 0.55;
    float omega = sqrt(9.8 * kMag);                          // 分散関係
    float cycles = max(floor(omega * 0.55), 1.0);            // ループ用に整数周期化
    float phase0 = hash21(vec2(fi, 5.3)) * TAU;
    float use = (on > 0.5 || i == 0) ? 1.0 : 0.0;            // off: うねり1成分だけ
    h += use * amp * cos(dot(k, p * 6.0) - TAU * ph * cycles + phase0);
    ampSum += use * amp;
  }
  h /= max(ampSum, 0.001);
  col = mix(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
  col = mix(col, colC, smoothstep(0.72, 0.95, h));           // 波頭の白み
  value = h * 0.5 + 0.5;
  disp = vec3(0.0, 0.0, h * 0.10);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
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
  vec2 windDir = normalize(vec2(1.0, 0.35));
  float windSpeed = 14.0 * amt;
  float L = windSpeed * windSpeed / 9.8;                     // 最大波の尺度
  float h = 0.0; float ampSum = 0.0;
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float ang = hash21(vec2(fi, 3.7)) * TAU;
    float kMag = 0.35 + hash21(vec2(fi, 9.1)) * 3.4;         // 波数
    vec2 k = vec2(cos(ang), sin(ang)) * kMag;
    float align = dot(normalize(k), windDir);
    float spectrum = exp(-1.0 / (kMag * L * 0.08)) / pow(kMag, 4.0)
                   * align * align;                          // Phillips P(k)
    float amp = sqrt(max(spectrum, 0.0)) * 0.55;
    float omega = sqrt(9.8 * kMag);                          // 分散関係
    float cycles = max(floor(omega * 0.55), 1.0);            // ループ用に整数周期化
    float phase0 = hash21(vec2(fi, 5.3)) * TAU;
    float use = (on > 0.5 || i == 0) ? 1.0 : 0.0;            // off: うねり1成分だけ
    h += use * amp * cos(dot(k, p * 6.0) - TAU * ph * cycles + phase0);
    ampSum += use * amp;
  }
  h /= max(ampSum, 0.001);
  col = mix(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
  col = mix(col, colC, smoothstep(0.72, 0.95, h));           // 波頭の白み
  value = h * 0.5 + 0.5;
  disp = vec3(0.0, 0.0, h * 0.10);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
