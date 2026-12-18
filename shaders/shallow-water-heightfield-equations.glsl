// 水面の波と岸での反射(GLSL)
// 波源と岸で鏡像にした波源の波を足し、反射と干渉を作る解析的近似の芯(浅水方程式の数値積分ではなく鏡像法)。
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
  vec2 src = vec2(0.0, 0.0);
  float h = 0.0;
  for (int i = 0; i < 5; i++) {                              // 本体+4つの鏡像波源
    vec2 m = src;
    if (i == 1) m = vec2(-1.0 - src.x, src.y);
    if (i == 2) m = vec2(1.0 - src.x, src.y);
    if (i == 3) m = vec2(src.x, -1.0 - src.y);
    if (i == 4) m = vec2(src.x, 1.0 - src.y);
    float refl = (i == 0) ? 1.0 : 0.75 * on;                 // off: 反射なし(岸で消える)
    float r = length(p - m);
    float front = fract(ph) * 1.4;                           // 波面の半径
    float wave = sin((r - front) * 42.0) * exp(-r * 2.2)
               * smoothstep(front + 0.05, front - 0.25, r);
    h += refl * wave;
  }
  h *= amt;
  col = mix(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
  col = mix(col, colC, smoothstep(0.55, 0.9, h));
  value = h * 0.5 + 0.5;
  disp = vec3(0.0, 0.0, h * 0.08);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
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
  vec2 src = vec2(0.0, 0.0);
  float h = 0.0;
  for (int i = 0; i < 5; i++) {                              // 本体+4つの鏡像波源
    vec2 m = src;
    if (i == 1) m = vec2(-1.0 - src.x, src.y);
    if (i == 2) m = vec2(1.0 - src.x, src.y);
    if (i == 3) m = vec2(src.x, -1.0 - src.y);
    if (i == 4) m = vec2(src.x, 1.0 - src.y);
    float refl = (i == 0) ? 1.0 : 0.75 * on;                 // off: 反射なし(岸で消える)
    float r = length(p - m);
    float front = fract(ph) * 1.4;                           // 波面の半径
    float wave = sin((r - front) * 42.0) * exp(-r * 2.2)
               * smoothstep(front + 0.05, front - 0.25, r);
    h += refl * wave;
  }
  h *= amt;
  col = mix(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
  col = mix(col, colC, smoothstep(0.55, 0.9, h));
  value = h * 0.5 + 0.5;
  disp = vec3(0.0, 0.0, h * 0.08);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
