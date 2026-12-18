// 並行編集で同時進行を示す(GLSL)
// 2つの出来事の物語時刻を同時に進め、切り替え間隔を短くしながら交互に見せる並行編集の芯。offは順番に見せる。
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
  float progA = ph; float progB = ph;                        // 同時進行(on)
  float seqA = clamp(ph * 2.0, 0.0, 1.0);                    // 順番(off)
  float seqB = clamp(ph * 2.0 - 1.0, 0.0, 1.0);
  float cutRate = mix(2.0, 9.0, ph);                         // 間隔が短くなる
  float shot = fract(ph * cutRate + ph * ph * 3.0);
  float showB = (shot < 0.5) ? 0.0 : 1.0;
  if (on < 0.5) showB = (ph < 0.5) ? 0.0 : 1.0;
  float pA = mix(seqA, progA, on); float pB = mix(seqB, progB, on);
  vec2 train = vec2(mix(-0.40, 0.30, pA), -0.08);
  vec2 runner = vec2(mix(-0.40, 0.30, pB), 0.02 + 0.05 * abs(sin(TAU * ph * 6.0)));
  float dA = smoothstep(0.16, 0.13, length((p - train) * vec2(0.55, 1.4)));
  float dB = smoothstep(0.10, 0.08, length(p - runner));
  vec3 shotA = mix(mix(colA, colB, uv.y), colC, dA);
  vec3 shotB = mix(mix(colB, colA, uv.y), vec3(0.95, 0.85, 0.70), dB);
  col = mix(shotA, shotB, showB);
  value = mix(pA, pB, showB) + showB * 0.2;
  disp = vec3(mix(train.x, runner.x, showB) * 0.3 * amt, 0.0, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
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
  float progA = ph; float progB = ph;                        // 同時進行(on)
  float seqA = clamp(ph * 2.0, 0.0, 1.0);                    // 順番(off)
  float seqB = clamp(ph * 2.0 - 1.0, 0.0, 1.0);
  float cutRate = mix(2.0, 9.0, ph);                         // 間隔が短くなる
  float shot = fract(ph * cutRate + ph * ph * 3.0);
  float showB = (shot < 0.5) ? 0.0 : 1.0;
  if (on < 0.5) showB = (ph < 0.5) ? 0.0 : 1.0;
  float pA = mix(seqA, progA, on); float pB = mix(seqB, progB, on);
  vec2 train = vec2(mix(-0.40, 0.30, pA), -0.08);
  vec2 runner = vec2(mix(-0.40, 0.30, pB), 0.02 + 0.05 * abs(sin(TAU * ph * 6.0)));
  float dA = smoothstep(0.16, 0.13, length((p - train) * vec2(0.55, 1.4)));
  float dB = smoothstep(0.10, 0.08, length(p - runner));
  vec3 shotA = mix(mix(colA, colB, uv.y), colC, dA);
  vec3 shotB = mix(mix(colB, colA, uv.y), vec3(0.95, 0.85, 0.70), dB);
  col = mix(shotA, shotB, showB);
  value = mix(pA, pB, showB) + showB * 0.2;
  disp = vec3(mix(train.x, runner.x, showB) * 0.3 * amt, 0.0, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
