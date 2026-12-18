// ホワイトノイズ(砂嵐画面)(GLSL)
// 画素ごとに無相関なハッシュ値を引くホワイトノイズの芯。全周波数に等しい成分を持つため最もざらつく。offは滑らかな放送画面。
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
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.1333, 0.1333, 0.2314
uniform vec3 uColorB; // @default 0.6039, 0.5490, 0.5961
uniform vec3 uColorC; // @default 0.9490, 0.9137, 0.8941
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
  float frame = floor(ph * 24.0);                            // 24fpsで引き直す
  vec2 cell = floor(uv * vec2(160.0, 100.0));
  float noiseVal = hash21(cell + frame * 17.17);             // 隣と無相関
  vec3 broadcast = mix(colA, colB, uv.y);
  broadcast = mix(broadcast, colC, smoothstep(0.18, 0.12, length(p - vec2(0.0, 0.05))));
  col = mix(broadcast, vec3(noiseVal), on * amt);
  value = mix(0.4, noiseVal, on);
  disp = vec3(0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.1333, 0.1333, 0.2314
uniform vec3 uColorB; // @default 0.6039, 0.5490, 0.5961
uniform vec3 uColorC; // @default 0.9490, 0.9137, 0.8941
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
  float frame = floor(ph * 24.0);                            // 24fpsで引き直す
  vec2 cell = floor(uv * vec2(160.0, 100.0));
  float noiseVal = hash21(cell + frame * 17.17);             // 隣と無相関
  vec3 broadcast = mix(colA, colB, uv.y);
  broadcast = mix(broadcast, colC, smoothstep(0.18, 0.12, length(p - vec2(0.0, 0.05))));
  col = mix(broadcast, vec3(noiseVal), on * amt);
  value = mix(0.4, noiseVal, on);
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
