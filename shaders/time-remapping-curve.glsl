// タイムリマップ(スローと早送り)(GLSL)
// 再生時刻を素材時刻へ写す曲線でスロー・早送り・巻き戻しを表すタイムリマップの芯。写像の微分が再生速度になる。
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
  float warp = 0.17 * amt * on;
  float src = uv.x + warp * sin(TAU * uv.x);                 // 写像 s(t)(uv.xが再生時刻)
  float speed = 1.0 + warp * TAU * cos(TAU * uv.x);          // 微分=速度(負で巻き戻し)
  float graph = exp(-abs(uv.y - clamp(src, 0.0, 1.0)) * 40.0);
  float srcNow = ph + warp * sin(TAU * ph);
  float ballY = 0.55 * abs(sin(srcNow * 3.14159 * 2.0));     // 素材時刻で跳ねる球
  float ball = smoothstep(0.09, 0.07, length(uv - vec2(ph, ballY * 0.7 + 0.12)));
  col = mix(colA, colB, uv.y);
  col += colC * graph * 0.8;
  col = mix(col, vec3(1.0), ball);
  value = speed * 0.4;
  disp = vec3(0.0, ballY * 0.25, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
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
  float warp = 0.17 * amt * on;
  float src = uv.x + warp * sin(TAU * uv.x);                 // 写像 s(t)(uv.xが再生時刻)
  float speed = 1.0 + warp * TAU * cos(TAU * uv.x);          // 微分=速度(負で巻き戻し)
  float graph = exp(-abs(uv.y - clamp(src, 0.0, 1.0)) * 40.0);
  float srcNow = ph + warp * sin(TAU * ph);
  float ballY = 0.55 * abs(sin(srcNow * 3.14159 * 2.0));     // 素材時刻で跳ねる球
  float ball = smoothstep(0.09, 0.07, length(uv - vec2(ph, ballY * 0.7 + 0.12)));
  col = mix(colA, colB, uv.y);
  col += colC * graph * 0.8;
  col = mix(col, vec3(1.0), ball);
  value = speed * 0.4;
  disp = vec3(0.0, ballY * 0.25, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
