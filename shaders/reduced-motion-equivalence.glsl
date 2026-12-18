// 動きを減らす代替表現(GLSL)
// 移動を抑えても出現と順序が伝わる代替表現の芯。onはその場のフェード、offは大きく滑り込んで弾む(prefers-reduced-motionの考え方)。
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
uniform vec3 uColorA; // @default 0.6157, 0.0902, 0.3020
uniform vec3 uColorB; // @default 0.9765, 0.6588, 0.8314
uniform vec3 uColorC; // @default 0.3765, 0.6471, 0.9804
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
  float enter = smoothstep(0.08, 0.42, ph) * (1.0 - smoothstep(0.85, 1.0, ph));
  float e1 = enter - 1.0;
  float backEase = 1.0 + 2.2 * e1 * e1 * e1 + 1.2 * e1 * e1;
  float slide = (1.0 - backEase) * -0.85 * (1.0 - on);       // off: 滑り込み+弾み
  float opacity = mix(clamp(enter * 1.6, 0.0, 1.0), enter, on); // on: フェードだけ
  vec2 cardC = vec2(slide, 0.0);
  vec2 q = p - cardC;
  float card = smoothstep(0.30, 0.29, max(abs(q.x) * 1.25, abs(q.y)));
  float lines = smoothstep(0.015, 0.008, abs(fract(q.y * 9.0) - 0.5)) * card;
  col = mix(colA, colB, uv.y);
  col = mix(col, vec3(0.96, 0.95, 0.92), card * opacity);
  col = mix(col, colC, lines * opacity);
  value = opacity;
  disp = vec3(slide * 0.4 * amt, 0.0, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.6157, 0.0902, 0.3020
uniform vec3 uColorB; // @default 0.9765, 0.6588, 0.8314
uniform vec3 uColorC; // @default 0.3765, 0.6471, 0.9804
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
  float enter = smoothstep(0.08, 0.42, ph) * (1.0 - smoothstep(0.85, 1.0, ph));
  float e1 = enter - 1.0;
  float backEase = 1.0 + 2.2 * e1 * e1 * e1 + 1.2 * e1 * e1;
  float slide = (1.0 - backEase) * -0.85 * (1.0 - on);       // off: 滑り込み+弾み
  float opacity = mix(clamp(enter * 1.6, 0.0, 1.0), enter, on); // on: フェードだけ
  vec2 cardC = vec2(slide, 0.0);
  vec2 q = p - cardC;
  float card = smoothstep(0.30, 0.29, max(abs(q.x) * 1.25, abs(q.y)));
  float lines = smoothstep(0.015, 0.008, abs(fract(q.y * 9.0) - 0.5)) * card;
  col = mix(colA, colB, uv.y);
  col = mix(col, vec3(0.96, 0.95, 0.92), card * opacity);
  col = mix(col, colC, lines * opacity);
  value = opacity;
  disp = vec3(slide * 0.4 * amt, 0.0, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
