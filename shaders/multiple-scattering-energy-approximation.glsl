// 雲の影側が真っ暗にならない多重散乱(GLSL)
// 散乱次数ごとに減衰を緩めて足す多重散乱のエネルギー近似の芯。次数が上がるほど光が回り込み、影側が持ち上がる。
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
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.0706, 0.2275, 0.3608
uniform vec3 uColorB; // @default 0.1804, 0.5255, 0.6706
uniform vec3 uColorC; // @default 0.6588, 0.8549, 0.8627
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
  float r2 = dot(p * 2.0, p * 2.0);
  float thickness = 2.0 * sqrt(max(1.0 - r2, 0.0));          // 球状媒質の厚み
  vec3 nrm = normalize(vec3(p * 2.0, sqrt(max(1.0 - r2, 0.001))));
  vec3 lightDir = normalize(vec3(cos(TAU * ph) * 0.8, 0.45, 0.65));
  float mu = dot(nrm, lightDir);
  float albedo = 0.92;
  float single = exp(-thickness * 1.6) * max(mu, 0.0);       // 単一散乱: 影側は暗い
  float multi = 0.0; float weight = 1.0;
  for (int k = 1; k <= 4; k++) {                             // 次数ごとの回り込み
    float order = float(k);
    weight *= albedo;
    float widen = 1.0 / (1.0 + order * 0.9);                 // 次数ほど減衰が緩い
    multi += weight * exp(-thickness * 1.6 * widen)
           * (0.5 + 0.5 * mu * widen) / order;
  }
  float energy = single + multi * 0.55 * amt * on;
  col = mix(colA, colB, clamp(energy, 0.0, 1.0));
  col = mix(col, colC, smoothstep(0.75, 1.1, energy));
  col *= smoothstep(1.05, 0.95, r2);                         // 球の外は背景
  value = energy;
  disp = vec3(0.0, 0.0, thickness * 0.04);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.0706, 0.2275, 0.3608
uniform vec3 uColorB; // @default 0.1804, 0.5255, 0.6706
uniform vec3 uColorC; // @default 0.6588, 0.8549, 0.8627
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
  float r2 = dot(p * 2.0, p * 2.0);
  float thickness = 2.0 * sqrt(max(1.0 - r2, 0.0));          // 球状媒質の厚み
  vec3 nrm = normalize(vec3(p * 2.0, sqrt(max(1.0 - r2, 0.001))));
  vec3 lightDir = normalize(vec3(cos(TAU * ph) * 0.8, 0.45, 0.65));
  float mu = dot(nrm, lightDir);
  float albedo = 0.92;
  float single = exp(-thickness * 1.6) * max(mu, 0.0);       // 単一散乱: 影側は暗い
  float multi = 0.0; float weight = 1.0;
  for (int k = 1; k <= 4; k++) {                             // 次数ごとの回り込み
    float order = float(k);
    weight *= albedo;
    float widen = 1.0 / (1.0 + order * 0.9);                 // 次数ほど減衰が緩い
    multi += weight * exp(-thickness * 1.6 * widen)
           * (0.5 + 0.5 * mu * widen) / order;
  }
  float energy = single + multi * 0.55 * amt * on;
  col = mix(colA, colB, clamp(energy, 0.0, 1.0));
  col = mix(col, colC, smoothstep(0.75, 1.1, energy));
  col *= smoothstep(1.05, 0.95, r2);                         // 球の外は背景
  value = energy;
  disp = vec3(0.0, 0.0, thickness * 0.04);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
