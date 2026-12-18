// 目標を向き続けるエイム拘束(GLSL)
// 目標方向をforwardとし、up基準からright=normalize(cross(up,forward))、真のup=cross(forward,right)を作ってロールを0に保つエイム拘束の芯。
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
  vec3 target = vec3(cos(TAU * ph) * 1.6, 0.55 + 0.35 * sin(TAU * ph * 2.0), sin(TAU * ph) * 1.6);
  vec3 desired = normalize(target);
  vec3 forward = normalize(mix(vec3(0.0, 0.15, 1.0), desired, on)); // off: 正面固定
  vec3 upRef = vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(upRef, forward));
  vec3 trueUp = cross(forward, right);                       // ロール0の基底
  float roll = trueUp.x;                                     // 常に0付近
  float align = dot(forward, desired);                       // 向きの一致度
  float yaw = atan(forward.x, forward.z);
  vec2 dial = vec2(sin(yaw), cos(yaw)) * 0.30;
  float marker = smoothstep(0.09, 0.07, length(p - dial));
  float fin = smoothstep(0.03, 0.0, abs(p.x)) * smoothstep(0.05, 0.30, p.y); // 背びれ=真上
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, max(marker, fin * on));
  value = align * 0.5 + 0.5 + roll * 0.0;
  disp = vec3(forward.x, forward.y, 0.0) * 0.22 * amt;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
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
  vec3 target = vec3(cos(TAU * ph) * 1.6, 0.55 + 0.35 * sin(TAU * ph * 2.0), sin(TAU * ph) * 1.6);
  vec3 desired = normalize(target);
  vec3 forward = normalize(mix(vec3(0.0, 0.15, 1.0), desired, on)); // off: 正面固定
  vec3 upRef = vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(upRef, forward));
  vec3 trueUp = cross(forward, right);                       // ロール0の基底
  float roll = trueUp.x;                                     // 常に0付近
  float align = dot(forward, desired);                       // 向きの一致度
  float yaw = atan(forward.x, forward.z);
  vec2 dial = vec2(sin(yaw), cos(yaw)) * 0.30;
  float marker = smoothstep(0.09, 0.07, length(p - dial));
  float fin = smoothstep(0.03, 0.0, abs(p.x)) * smoothstep(0.05, 0.30, p.y); // 背びれ=真上
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, max(marker, fin * on));
  value = align * 0.5 + 0.5 + roll * 0.0;
  disp = vec3(forward.x, forward.y, 0.0) * 0.22 * amt;
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
