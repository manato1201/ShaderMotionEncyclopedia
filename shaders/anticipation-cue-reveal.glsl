// 予告サイン付きのカード出現(GLSL)
// 出現位置へ予告リングを先に出し(0.30-0.48)、視線が集まってからカードを出す(0.50-0.62)予告サインの芯。offは予告なしで突然現れる。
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
uniform float uLoop; // @default 8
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
  vec2 spot = vec2(0.12, 0.05);
  float cueProg = smoothstep(0.30, 0.48, ph);
  float cueAlpha = on * smoothstep(0.30, 0.36, ph) * (1.0 - smoothstep(0.48, 0.54, ph));
  float cueR = mix(0.34, 0.17, cueProg);                    // リングが縮んで寄る
  float ring = smoothstep(0.025, 0.0, abs(length(p - spot) - cueR)) * cueAlpha;
  float reveal = smoothstep(0.50, 0.62, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
  float cardScale = mix(0.55, 1.0, reveal);
  vec2 q = (p - spot) / max(cardScale, 0.001);
  float card = smoothstep(0.16, 0.15, max(abs(q.x), abs(q.y) * 1.35)) * reveal;
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, ring);
  col = mix(col, vec3(0.96, 0.94, 0.88), card);
  value = ring + reveal;
  disp = vec3(0.0, reveal * 0.06 * amt, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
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
  vec2 spot = vec2(0.12, 0.05);
  float cueProg = smoothstep(0.30, 0.48, ph);
  float cueAlpha = on * smoothstep(0.30, 0.36, ph) * (1.0 - smoothstep(0.48, 0.54, ph));
  float cueR = mix(0.34, 0.17, cueProg);                    // リングが縮んで寄る
  float ring = smoothstep(0.025, 0.0, abs(length(p - spot) - cueR)) * cueAlpha;
  float reveal = smoothstep(0.50, 0.62, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
  float cardScale = mix(0.55, 1.0, reveal);
  vec2 q = (p - spot) / max(cardScale, 0.001);
  float card = smoothstep(0.16, 0.15, max(abs(q.x), abs(q.y) * 1.35)) * reveal;
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, ring);
  col = mix(col, vec3(0.96, 0.94, 0.88), card);
  value = ring + reveal;
  disp = vec3(0.0, reveal * 0.06 * amt, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
