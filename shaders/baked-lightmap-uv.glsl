// ライトマップ焼き込み(GLSL)
// 第2UV(lightmap UV)へ事前計算した放射照度(窓光の溜まり+跳ね返り+隅の暗がり)を焼き、実行時はアルベドへ掛けるだけの芯。時間に依存しないのが焼き込みの証拠。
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
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.9373, 0.2784, 0.4353
uniform vec3 uColorB; // @default 0.0667, 0.5412, 0.6980
uniform vec3 uColorC; // @default 1.0000, 0.8196, 0.4000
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
  vec2 lmUv = uv;                                            // lightmap 用の第2UV
  float pool = exp(-dot(lmUv - vec2(0.68, 0.62), lmUv - vec2(0.68, 0.62)) / 0.045);
  float bounce = 0.30 * exp(-abs(lmUv.y - 0.15) * 3.0);      // 床からの跳ね返り
  float corner = smoothstep(0.0, 0.45, min(min(lmUv.x, 1.0 - lmUv.x), lmUv.y));
  float baked = (0.22 + 0.95 * pool + bounce) * (0.35 + 0.65 * corner); // 焼き込んだ照度
  float checker = fract((floor(uv.x * 8.0) + floor(uv.y * 8.0)) * 0.5) * 2.0;
  vec3 albedo = mix(colA, colB, checker * 0.55);
  float irr = mix(0.55, baked * amt, on);                    // off: 平坦な照度
  col = albedo * irr + colC * pool * 0.25 * on;
  value = irr;
  disp = vec3(0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.9373, 0.2784, 0.4353
uniform vec3 uColorB; // @default 0.0667, 0.5412, 0.6980
uniform vec3 uColorC; // @default 1.0000, 0.8196, 0.4000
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
  vec2 lmUv = uv;                                            // lightmap 用の第2UV
  float pool = exp(-dot(lmUv - vec2(0.68, 0.62), lmUv - vec2(0.68, 0.62)) / 0.045);
  float bounce = 0.30 * exp(-abs(lmUv.y - 0.15) * 3.0);      // 床からの跳ね返り
  float corner = smoothstep(0.0, 0.45, min(min(lmUv.x, 1.0 - lmUv.x), lmUv.y));
  float baked = (0.22 + 0.95 * pool + bounce) * (0.35 + 0.65 * corner); // 焼き込んだ照度
  float checker = fract((floor(uv.x * 8.0) + floor(uv.y * 8.0)) * 0.5) * 2.0;
  vec3 albedo = mix(colA, colB, checker * 0.55);
  float irr = mix(0.55, baked * amt, on);                    // off: 平坦な照度
  col = albedo * irr + colC * pool * 0.25 * on;
  value = irr;
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
