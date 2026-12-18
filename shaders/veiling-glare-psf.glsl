// ベイリンググレア(白っぽい霞)(GLSL)
// 強い光がレンズ内で広い裾を持つPSFで画面全体へ散り、暗部を持ち上げるベイリンググレアの芯。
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
uniform vec3 uColorA; // @default 0.0588, 0.2980, 0.3608
uniform vec3 uColorB; // @default 0.1647, 0.6157, 0.5608
uniform vec3 uColorC; // @default 0.9137, 0.7686, 0.4157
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
  vec3 scene = mix(colA * 0.35, colA, uv.y);                 // 暗い室内
  vec2 windowC = vec2(0.68, 0.66);
  float windowMask = smoothstep(0.20, 0.18, max(abs(uv.x - windowC.x), abs(uv.y - windowC.y) * 1.3));
  scene = mix(scene, vec3(1.0, 0.97, 0.90), windowMask);     // 強い光源
  float r = length(uv - windowC);
  float psf = 1.0 / (1.0 + pow(r / 0.16, 2.0));              // 広い裾のPSF
  float glareAmt = (0.16 + 0.38 * psf) * amt * on;           // 全体へ薄く散る
  vec3 glareCol = vec3(0.92, 0.90, 0.82);
  col = scene * (1.0 - glareAmt) + glareCol * glareAmt;      // 暗部が持ち上がる
  value = glareAmt;
  disp = vec3(0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.0588, 0.2980, 0.3608
uniform vec3 uColorB; // @default 0.1647, 0.6157, 0.5608
uniform vec3 uColorC; // @default 0.9137, 0.7686, 0.4157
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
  vec3 scene = mix(colA * 0.35, colA, uv.y);                 // 暗い室内
  vec2 windowC = vec2(0.68, 0.66);
  float windowMask = smoothstep(0.20, 0.18, max(abs(uv.x - windowC.x), abs(uv.y - windowC.y) * 1.3));
  scene = mix(scene, vec3(1.0, 0.97, 0.90), windowMask);     // 強い光源
  float r = length(uv - windowC);
  float psf = 1.0 / (1.0 + pow(r / 0.16, 2.0));              // 広い裾のPSF
  float glareAmt = (0.16 + 0.38 * psf) * amt * on;           // 全体へ薄く散る
  vec3 glareCol = vec3(0.92, 0.90, 0.82);
  col = scene * (1.0 - glareAmt) + glareCol * glareAmt;      // 暗部が持ち上がる
  value = glareAmt;
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
