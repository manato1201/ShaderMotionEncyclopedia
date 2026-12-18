// 待機モーション(呼吸と微揺れ)(GLSL)
// 呼吸(胸の膨らみ)+重心の微揺れ(低周波の重ね)+視線のさまよいを足す待機モーションの芯。表示は読み取りのため誇張する。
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
  float breath = sin(TAU * ph * 2.0);                        // 呼吸 2周期/loop
  float sway = 0.6 * sin(TAU * ph) + 0.4 * sin(TAU * ph * 3.0 + 1.3); // 重心の微揺れ
  float gaze = sin(TAU * ph * 5.0 + 0.7);                    // 視線のさまよい
  float ampScale = 0.035 * amt * on;                         // 実寸は±1.8cm程度を誇張
  vec2 bodyC = vec2(sway * ampScale, -0.05 + breath * 0.012 * on);
  float body = smoothstep(0.30, 0.27, length((p - bodyC) * vec2(1.7, 1.0)));
  vec2 headC = bodyC + vec2(gaze * 0.02 * on, 0.34);
  float head = smoothstep(0.11, 0.09, length(p - headC));
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, max(body, head));
  value = (sway * 0.5 + 0.5) * on + breath * 0.1 * on;
  disp = vec3(sway * ampScale * 2.0, breath * 0.02 * on, 0.0);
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
  float breath = sin(TAU * ph * 2.0);                        // 呼吸 2周期/loop
  float sway = 0.6 * sin(TAU * ph) + 0.4 * sin(TAU * ph * 3.0 + 1.3); // 重心の微揺れ
  float gaze = sin(TAU * ph * 5.0 + 0.7);                    // 視線のさまよい
  float ampScale = 0.035 * amt * on;                         // 実寸は±1.8cm程度を誇張
  vec2 bodyC = vec2(sway * ampScale, -0.05 + breath * 0.012 * on);
  float body = smoothstep(0.30, 0.27, length((p - bodyC) * vec2(1.7, 1.0)));
  vec2 headC = bodyC + vec2(gaze * 0.02 * on, 0.34);
  float head = smoothstep(0.11, 0.09, length(p - headC));
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, max(body, head));
  value = (sway * 0.5 + 0.5) * on + breath * 0.1 * on;
  disp = vec3(sway * ampScale * 2.0, breath * 0.02 * on, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
