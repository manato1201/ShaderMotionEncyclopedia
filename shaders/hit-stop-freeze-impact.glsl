// ヒットストップ(当たった瞬間の静止)(GLSL)
// 接触時刻の直後だけ素材時刻の進みを止める時間写像(ヒットストップ)の芯。凍結区間では姿勢が同じ値に張り付く。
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
  float impact = 0.45; float freeze = 0.13 * amt;            // 接触と停止時間
  float frozen = clamp((ph - impact) / max(freeze, 0.001), 0.0, 1.0) * freeze * on;
  float srcPh = ph - frozen;                                 // 素材時刻(onは遅れて進む)
  float inFreeze = on * smoothstep(impact, impact + 0.01, ph)
                 * (1.0 - smoothstep(impact + freeze - 0.01, impact + freeze, ph));
  vec2 ball = vec2(mix(-0.38, 0.38, srcPh), 0.05 + 0.22 * sin(srcPh * 3.14159));
  float disc = smoothstep(0.15, 0.13, length(p - ball));
  float ring = smoothstep(0.03, 0.0, abs(length(p - ball) - 0.22)) * inFreeze;
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, disc);
  col += vec3(1.0, 0.9, 0.6) * ring;                         // 衝撃の輪
  value = disc + inFreeze;
  disp = vec3(ball.x * 0.35, ball.y * 0.2, 0.0);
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
  float impact = 0.45; float freeze = 0.13 * amt;            // 接触と停止時間
  float frozen = clamp((ph - impact) / max(freeze, 0.001), 0.0, 1.0) * freeze * on;
  float srcPh = ph - frozen;                                 // 素材時刻(onは遅れて進む)
  float inFreeze = on * smoothstep(impact, impact + 0.01, ph)
                 * (1.0 - smoothstep(impact + freeze - 0.01, impact + freeze, ph));
  vec2 ball = vec2(mix(-0.38, 0.38, srcPh), 0.05 + 0.22 * sin(srcPh * 3.14159));
  float disc = smoothstep(0.15, 0.13, length(p - ball));
  float ring = smoothstep(0.03, 0.0, abs(length(p - ball) - 0.22)) * inFreeze;
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, disc);
  col += vec3(1.0, 0.9, 0.6) * ring;                         // 衝撃の輪
  value = disc + inFreeze;
  disp = vec3(ball.x * 0.35, ball.y * 0.2, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
