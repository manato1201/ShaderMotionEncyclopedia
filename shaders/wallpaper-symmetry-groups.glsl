// 対称模様(壁紙パターン)(GLSL)
// 基本領域の原画を鏡映と回転で複製して全面模様を作る壁紙対称の芯。セル内の座標を折り畳んでからモチーフを引く。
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
  vec2 grid = vec2(6.0, 4.0);
  vec2 cell = floor(uv * grid);
  vec2 local = fract(uv * grid) - 0.5;
  vec2 folded = abs(local);                                  // 鏡映で折り畳む
  if (fract((cell.x + cell.y) * 0.5) > 0.25) folded = vec2(folded.y, folded.x); // 90度回転
  float petal = length(folded - vec2(0.16, 0.16)) - 0.13;    // 花びらのモチーフ
  float motifOn = smoothstep(0.02, -0.02, petal);
  float hashRot = hash21(cell) * TAU;                        // off: 向きも位置もばらばら
  vec2 scattered = vec2(cos(hashRot) * local.x - sin(hashRot) * local.y,
                        sin(hashRot) * local.x + cos(hashRot) * local.y);
  float motifOff = smoothstep(0.02, -0.02, length(scattered - vec2(0.10, 0.10)) - 0.13);
  float motif = mix(motifOff, motifOn, on);
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, motif * amt);
  value = motif;
  disp = vec3(0.0, 0.0, motif * 0.03);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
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
  vec2 grid = vec2(6.0, 4.0);
  vec2 cell = floor(uv * grid);
  vec2 local = fract(uv * grid) - 0.5;
  vec2 folded = abs(local);                                  // 鏡映で折り畳む
  if (fract((cell.x + cell.y) * 0.5) > 0.25) folded = vec2(folded.y, folded.x); // 90度回転
  float petal = length(folded - vec2(0.16, 0.16)) - 0.13;    // 花びらのモチーフ
  float motifOn = smoothstep(0.02, -0.02, petal);
  float hashRot = hash21(cell) * TAU;                        // off: 向きも位置もばらばら
  vec2 scattered = vec2(cos(hashRot) * local.x - sin(hashRot) * local.y,
                        sin(hashRot) * local.x + cos(hashRot) * local.y);
  float motifOff = smoothstep(0.02, -0.02, length(scattered - vec2(0.10, 0.10)) - 0.13);
  float motif = mix(motifOff, motifOn, on);
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, motif * amt);
  value = motif;
  disp = vec3(0.0, 0.0, motif * 0.03);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
