// 被写界深度（絞りで前後のぼけを変える）(GLSL)
// 錯乱円(CoC)=絞り×|深度-焦点距離|/深度でぼけ量を決め、鮮明像とぼけた像を混ぜる被写界深度の芯。uv.yが深度、焦点は列を往復する。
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
  float depth = mix(0.8, 5.2, uv.y);                         // 手前..奥
  float focus = mix(1.2, 4.6, 0.5 + 0.5 * sin(TAU * ph));    // 焦点の往復
  float aperture = 0.55 * amt;                               // F1.8相当の開き
  float coc = aperture * abs(depth - focus) / depth;         // 錯乱円の大きさ
  coc *= on;                                                 // off: 絞り込み=全鮮明
  vec2 cell = floor(uv * vec2(14.0, 9.0));
  vec2 cellC = (cell + 0.5) / vec2(14.0, 9.0);
  float flower = smoothstep(0.035, 0.020, length(uv - cellC));
  vec3 sharp = mix(colA, colC, flower);
  sharp = mix(sharp, colB, hash21(cell) * 0.35);
  vec3 blurred = mix(colA, colB, uv.y) * 0.9;                // ぼけ=近傍の平均色
  col = mix(sharp, blurred, clamp(coc * 2.2, 0.0, 1.0));
  value = coc;
  disp = vec3(0.0, 0.0, -depth * 0.03);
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
  float depth = mix(0.8, 5.2, uv.y);                         // 手前..奥
  float focus = mix(1.2, 4.6, 0.5 + 0.5 * sin(TAU * ph));    // 焦点の往復
  float aperture = 0.55 * amt;                               // F1.8相当の開き
  float coc = aperture * abs(depth - focus) / depth;         // 錯乱円の大きさ
  coc *= on;                                                 // off: 絞り込み=全鮮明
  vec2 cell = floor(uv * vec2(14.0, 9.0));
  vec2 cellC = (cell + 0.5) / vec2(14.0, 9.0);
  float flower = smoothstep(0.035, 0.020, length(uv - cellC));
  vec3 sharp = mix(colA, colC, flower);
  sharp = mix(sharp, colB, hash21(cell) * 0.35);
  vec3 blurred = mix(colA, colB, uv.y) * 0.9;                // ぼけ=近傍の平均色
  col = mix(sharp, blurred, clamp(coc * 2.2, 0.0, 1.0));
  value = coc;
  disp = vec3(0.0, 0.0, -depth * 0.03);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
