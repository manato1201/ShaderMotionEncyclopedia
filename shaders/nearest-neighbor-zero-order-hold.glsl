// ピクセル化（最近傍で拡大する）(GLSL)
// セル中心の値をそのまま保持する最近傍(零次ホールド)拡大の芯。混ぜないのでピクセルが四角く残る。offは近傍平均でぼやける。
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
uniform vec3 uColorA; // @default 0.2627, 0.3804, 0.9333
uniform vec3 uColorB; // @default 0.2980, 0.7882, 0.9412
uniform vec3 uColorC; // @default 1.0000, 0.8392, 0.0392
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
  vec2 res = vec2(28.0, 18.0);
  vec2 cellUv = (floor(uv * res) + 0.5) / res;               // セル中心=保持する値
  vec2 q = mix(uv, cellUv, on);
  float disc = smoothstep(0.24, 0.22, length(q - vec2(0.42, 0.55)));
  float stripes = fract((q.x + q.y) * 7.0);
  vec3 sharp = mix(colA, colB, stripes);
  sharp = mix(sharp, colC, disc);
  vec2 qBlur = uv + vec2(sin(uv.y * 40.0), cos(uv.x * 40.0)) * 0.012 * (1.0 - on);
  float discBlur = smoothstep(0.30, 0.14, length(qBlur - vec2(0.42, 0.55)));
  vec3 blurred = mix(colA, colB, fract((qBlur.x + qBlur.y) * 7.0));
  blurred = mix(blurred, colC, discBlur);
  col = mix(blurred, sharp, on);
  value = dot(col, vec3(0.333));
  disp = vec3(0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.2627, 0.3804, 0.9333
uniform vec3 uColorB; // @default 0.2980, 0.7882, 0.9412
uniform vec3 uColorC; // @default 1.0000, 0.8392, 0.0392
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
  vec2 res = vec2(28.0, 18.0);
  vec2 cellUv = (floor(uv * res) + 0.5) / res;               // セル中心=保持する値
  vec2 q = mix(uv, cellUv, on);
  float disc = smoothstep(0.24, 0.22, length(q - vec2(0.42, 0.55)));
  float stripes = fract((q.x + q.y) * 7.0);
  vec3 sharp = mix(colA, colB, stripes);
  sharp = mix(sharp, colC, disc);
  vec2 qBlur = uv + vec2(sin(uv.y * 40.0), cos(uv.x * 40.0)) * 0.012 * (1.0 - on);
  float discBlur = smoothstep(0.30, 0.14, length(qBlur - vec2(0.42, 0.55)));
  vec3 blurred = mix(colA, colB, fract((qBlur.x + qBlur.y) * 7.0));
  blurred = mix(blurred, colC, discBlur);
  col = mix(blurred, sharp, on);
  value = dot(col, vec3(0.333));
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
