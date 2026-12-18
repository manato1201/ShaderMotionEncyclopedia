// SDFで縁取り・膨張(距離一定の輪郭)(GLSL)
// 符号付き距離場dから距離一定の輪郭(d=constの等値線)を直接取り出す芯。offは粗いボクセル化で縁がギザギザになる。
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
uniform vec3 uColorA; // @default 0.8941, 0.3412, 0.1804
uniform vec3 uColorB; // @default 0.9490, 0.6471, 0.2549
uniform vec3 uColorC; // @default 0.1804, 0.5255, 0.6706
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
  vec2 q = p * 2.2;
  if (on < 0.5) q = floor(q * 7.0) / 7.0 + 0.07;             // off: 粗いボクセル近似
  float dCircleL = length(q - vec2(-0.32, 0.28)) - 0.38;     // ハートの2つの丸
  float dCircleR = length(q - vec2(0.32, 0.28)) - 0.38;
  vec2 rot = vec2(q.x * 0.7071 - q.y * 0.7071, q.x * 0.7071 + q.y * 0.7071);
  vec2 boxD = abs(rot - vec2(0.0, 0.05)) - vec2(0.52, 0.52);
  vec2 boxPos = vec2(max(boxD.x, 0.0), max(boxD.y, 0.0));
  float dBox = length(boxPos) + min(max(boxD.x, boxD.y), 0.0);
  float d = min(min(dCircleL, dCircleR), dBox);              // SDFの和集合
  float spacing = 0.16;
  float iso = smoothstep(0.045, 0.0, abs(fract(d / spacing + ph) - 0.5) * spacing);
  float fill = smoothstep(0.01, -0.01, d);
  float glow = exp(-abs(d) * 5.0);
  col = mix(colA * 0.35, colB, fill * 0.75);
  col += colC * (iso * 0.55 + glow * 0.45) * amt;            // 等値線と縁の光
  value = d * 0.5 + 0.5;
  disp = vec3(0.0, 0.0, fill * 0.05);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.8941, 0.3412, 0.1804
uniform vec3 uColorB; // @default 0.9490, 0.6471, 0.2549
uniform vec3 uColorC; // @default 0.1804, 0.5255, 0.6706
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
  vec2 q = p * 2.2;
  if (on < 0.5) q = floor(q * 7.0) / 7.0 + 0.07;             // off: 粗いボクセル近似
  float dCircleL = length(q - vec2(-0.32, 0.28)) - 0.38;     // ハートの2つの丸
  float dCircleR = length(q - vec2(0.32, 0.28)) - 0.38;
  vec2 rot = vec2(q.x * 0.7071 - q.y * 0.7071, q.x * 0.7071 + q.y * 0.7071);
  vec2 boxD = abs(rot - vec2(0.0, 0.05)) - vec2(0.52, 0.52);
  vec2 boxPos = vec2(max(boxD.x, 0.0), max(boxD.y, 0.0));
  float dBox = length(boxPos) + min(max(boxD.x, boxD.y), 0.0);
  float d = min(min(dCircleL, dCircleR), dBox);              // SDFの和集合
  float spacing = 0.16;
  float iso = smoothstep(0.045, 0.0, abs(fract(d / spacing + ph) - 0.5) * spacing);
  float fill = smoothstep(0.01, -0.01, d);
  float glow = exp(-abs(d) * 5.0);
  col = mix(colA * 0.35, colB, fill * 0.75);
  col += colC * (iso * 0.55 + glow * 0.45) * amt;            // 等値線と縁の光
  value = d * 0.5 + 0.5;
  disp = vec3(0.0, 0.0, fill * 0.05);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
