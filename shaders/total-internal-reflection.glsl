// 水中から見た水面(スネルの窓)(GLSL)
// 臨界角asin(1/1.33)の内側だけ空が見え、外側は全反射で鏡になるスネルの窓の芯。uvの半径が視線の入射角。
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
uniform vec3 uColorA; // @default 1.0000, 0.5412, 0.5020
uniform vec3 uColorB; // @default 1.0000, 0.8196, 0.8627
uniform vec3 uColorC; // @default 0.2000, 0.2549, 0.3333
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
  float theta = length(p) * 2.0 * 1.5708;                    // 入射角 0..90度
  float critical = asin(1.0 / 1.33);                         // 臨界角 約48.8度
  float windowMask = smoothstep(critical + 0.03, critical - 0.03, theta);
  float showWindow = mix(1.0, windowMask, on);               // off: 全面が空
  vec2 sunPos = vec2(0.18 * cos(TAU * ph), 0.14 * sin(TAU * ph));
  float sun = smoothstep(0.10, 0.05, length(p - sunPos));
  vec3 sky = mix(colB, colC, sun) + vec3(1.0, 0.85, 0.55) * sun;
  vec3 mirror = mix(colA, colA * 1.5, 0.5 + 0.5 * sin(uv.x * 30.0 + TAU * ph * 2.0));
  col = mix(mirror, sky, showWindow);
  value = (1.0 - windowMask) * on + sun * 0.4;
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
uniform vec3 uColorA; // @default 1.0000, 0.5412, 0.5020
uniform vec3 uColorB; // @default 1.0000, 0.8196, 0.8627
uniform vec3 uColorC; // @default 0.2000, 0.2549, 0.3333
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
  float theta = length(p) * 2.0 * 1.5708;                    // 入射角 0..90度
  float critical = asin(1.0 / 1.33);                         // 臨界角 約48.8度
  float windowMask = smoothstep(critical + 0.03, critical - 0.03, theta);
  float showWindow = mix(1.0, windowMask, on);               // off: 全面が空
  vec2 sunPos = vec2(0.18 * cos(TAU * ph), 0.14 * sin(TAU * ph));
  float sun = smoothstep(0.10, 0.05, length(p - sunPos));
  vec3 sky = mix(colB, colC, sun) + vec3(1.0, 0.85, 0.55) * sun;
  vec3 mirror = mix(colA, colA * 1.5, 0.5 + 0.5 * sin(uv.x * 30.0 + TAU * ph * 2.0));
  col = mix(mirror, sky, showWindow);
  value = (1.0 - windowMask) * on + sun * 0.4;
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
