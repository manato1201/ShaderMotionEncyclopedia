// 潰れて戻るソフトボディ(形状マッチング)(GLSL)
// 変形から最適な剛体回転(極分解)を求め、元の形をその回転で置いた目標位置へ引き戻す形状マッチングの芯。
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
  float press = (0.5 + 0.5 * sin(TAU * ph)) * amt;           // プレスの強さ
  float sx = 1.0 + press * 0.55; float sy = 1.0 - press * 0.42; // 潰れ(体積は近似保存)
  float shearF = press * 0.30;
  float a11 = sx; float a12 = shearF; float a21 = 0.0; float a22 = sy; // 変形行列A
  float rotAng = atan(a21 - a12, a11 + a22);                 // 極分解の回転角
  vec2 rest = p * 1.6;                                       // 元の形の点
  vec2 deformed = vec2(a11 * rest.x + a12 * rest.y, a21 * rest.x + a22 * rest.y);
  vec2 goal = vec2(cos(rotAng) * rest.x - sin(rotAng) * rest.y,
                   sin(rotAng) * rest.x + cos(rotAng) * rest.y); // 目標位置
  float stiffness = 0.72 * on;                               // off: 引き戻しなし
  vec2 pos = mix(deformed, goal, stiffness);
  float strain = length(deformed - goal);
  float inside = smoothstep(0.62, 0.58, max(abs(pos.x), abs(pos.y)));
  col = mix(colA, colB, clamp(strain, 0.0, 1.0));
  col = mix(col, colC, inside * 0.65);
  value = length(pos - goal); // 引き戻し後に残るずれ
  disp = vec3((pos.x - rest.x) * 0.18, (pos.y - rest.y) * 0.18, 0.0);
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
  float press = (0.5 + 0.5 * sin(TAU * ph)) * amt;           // プレスの強さ
  float sx = 1.0 + press * 0.55; float sy = 1.0 - press * 0.42; // 潰れ(体積は近似保存)
  float shearF = press * 0.30;
  float a11 = sx; float a12 = shearF; float a21 = 0.0; float a22 = sy; // 変形行列A
  float rotAng = atan(a21 - a12, a11 + a22);                 // 極分解の回転角
  vec2 rest = p * 1.6;                                       // 元の形の点
  vec2 deformed = vec2(a11 * rest.x + a12 * rest.y, a21 * rest.x + a22 * rest.y);
  vec2 goal = vec2(cos(rotAng) * rest.x - sin(rotAng) * rest.y,
                   sin(rotAng) * rest.x + cos(rotAng) * rest.y); // 目標位置
  float stiffness = 0.72 * on;                               // off: 引き戻しなし
  vec2 pos = mix(deformed, goal, stiffness);
  float strain = length(deformed - goal);
  float inside = smoothstep(0.62, 0.58, max(abs(pos.x), abs(pos.y)));
  col = mix(colA, colB, clamp(strain, 0.0, 1.0));
  col = mix(col, colC, inside * 0.65);
  value = length(pos - goal); // 引き戻し後に残るずれ
  disp = vec3((pos.x - rest.x) * 0.18, (pos.y - rest.y) * 0.18, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
