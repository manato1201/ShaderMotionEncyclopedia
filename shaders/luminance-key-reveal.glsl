// 明るい所から現れる出現(輝度キー)(GLSL)
// 絵の輝度をキーにして閾値を下げていくと明るい所から順に現れる輝度キー出現の芯。offは全体が一様に現れる。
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
uniform vec3 uColorA; // @default 0.3765, 0.4235, 0.2196
uniform vec3 uColorB; // @default 0.8667, 0.6314, 0.3686
uniform vec3 uColorC; // @default 0.1569, 0.2118, 0.0941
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
  vec3 scene = mix(colA, colB, uv.y);
  scene = mix(scene, colC, smoothstep(0.30, 0.10, length(p - vec2(-0.12, 0.16))));
  scene = mix(scene, vec3(0.95), smoothstep(0.12, 0.06, length(p - vec2(0.22, -0.10))));
  float luma = dot(scene, vec3(0.2126, 0.7152, 0.0722));     // 輝度キー
  float threshold = 1.05 - ph * 1.25;                        // 閾値を下げていく
  float keyMask = smoothstep(threshold, threshold + 0.08, luma);
  float uniformMask = smoothstep(0.05, 0.85, ph);            // off: 一様に現れる
  float mask = mix(uniformMask, keyMask, on) * amt;
  col = mix(vec3(0.07, 0.08, 0.10), scene, clamp(mask, 0.0, 1.0));
  value = mask;
  disp = vec3(0.0, 0.0, mask * 0.04);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.3765, 0.4235, 0.2196
uniform vec3 uColorB; // @default 0.8667, 0.6314, 0.3686
uniform vec3 uColorC; // @default 0.1569, 0.2118, 0.0941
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
  vec3 scene = mix(colA, colB, uv.y);
  scene = mix(scene, colC, smoothstep(0.30, 0.10, length(p - vec2(-0.12, 0.16))));
  scene = mix(scene, vec3(0.95), smoothstep(0.12, 0.06, length(p - vec2(0.22, -0.10))));
  float luma = dot(scene, vec3(0.2126, 0.7152, 0.0722));     // 輝度キー
  float threshold = 1.05 - ph * 1.25;                        // 閾値を下げていく
  float keyMask = smoothstep(threshold, threshold + 0.08, luma);
  float uniformMask = smoothstep(0.05, 0.85, ph);            // off: 一様に現れる
  float mask = mix(uniformMask, keyMask, on) * amt;
  col = mix(vec3(0.07, 0.08, 0.10), scene, clamp(mask, 0.0, 1.0));
  value = mask;
  disp = vec3(0.0, 0.0, mask * 0.04);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
