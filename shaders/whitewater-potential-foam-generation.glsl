// 砕ける波頭の泡(GLSL)
// 波面の砕け具合(クレストの高さと急峻さ)から泡生成ポテンシャルを作り、流れで運ばれて残る泡にする芯。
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
  float wave1 = sin((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU);
  float wave2 = sin((uv.x * 5.0 - uv.y * 2.0 - ph * 3.0) * TAU + 1.7);
  float h = wave1 * 0.65 + wave2 * 0.35;                     // 波面の高さ
  float steep = abs(cos((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU)); // 急峻さ
  float potential = smoothstep(0.55, 0.95, h) * steep;       // 砕ける場所だけ
  vec2 advected = uv - vec2(0.06, 0.02);                     // 流れで運ばれた先の泡
  float hAdv = sin((advected.x * 3.0 + advected.y * 1.2 - (ph - 0.04) * 2.0) * TAU);
  float foamTrail = smoothstep(0.45, 0.9, hAdv) * 0.55;      // 残る泡
  float foam = clamp(potential + foamTrail, 0.0, 1.0) * on * amt;
  col = mix(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
  col = mix(col, vec3(0.97, 0.99, 1.0), foam);
  value = foam + h * 0.2;
  disp = vec3(0.0, 0.0, h * 0.07);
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
  float wave1 = sin((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU);
  float wave2 = sin((uv.x * 5.0 - uv.y * 2.0 - ph * 3.0) * TAU + 1.7);
  float h = wave1 * 0.65 + wave2 * 0.35;                     // 波面の高さ
  float steep = abs(cos((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU)); // 急峻さ
  float potential = smoothstep(0.55, 0.95, h) * steep;       // 砕ける場所だけ
  vec2 advected = uv - vec2(0.06, 0.02);                     // 流れで運ばれた先の泡
  float hAdv = sin((advected.x * 3.0 + advected.y * 1.2 - (ph - 0.04) * 2.0) * TAU);
  float foamTrail = smoothstep(0.45, 0.9, hAdv) * 0.55;      // 残る泡
  float foam = clamp(potential + foamTrail, 0.0, 1.0) * on * amt;
  col = mix(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
  col = mix(col, vec3(0.97, 0.99, 1.0), foam);
  value = foam + h * 0.2;
  disp = vec3(0.0, 0.0, h * 0.07);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
