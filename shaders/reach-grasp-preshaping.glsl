// 掴む前に手の形が決まる(GLSL)
// 到達距離に応じて指の開きを先に用意する(最大開口は接触前、そこから対象寸法へ閉じる)把持の事前形成の芯。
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
  float approach = smoothstep(0.05, 0.75, ph);               // リンゴへの接近
  float contact = smoothstep(0.72, 0.82, ph);
  float preshape = smoothstep(0.05, 0.55, ph) * (1.0 - contact * 0.55);
  float apertureOn = mix(0.05, 0.30, preshape);              // 先に開いて用意する
  float apertureOff = mix(0.05, 0.30, smoothstep(0.82, 0.95, ph)); // 触れてから開く
  float aperture = mix(apertureOff, apertureOn, on) * amt;
  vec2 hand = vec2(mix(-0.36, 0.10, approach), 0.02);
  vec2 apple = vec2(0.28, 0.0);
  float fingerA = smoothstep(0.07, 0.05, length(p - hand - vec2(0.10, aperture * 0.5)));
  float fingerB = smoothstep(0.07, 0.05, length(p - hand - vec2(0.10, -aperture * 0.5)));
  float fruit = smoothstep(0.13, 0.11, length(p - apple));
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, fruit);
  col = mix(col, vec3(0.95, 0.80, 0.65), max(fingerA, fingerB));
  value = aperture;
  disp = vec3(hand.x * 0.4, 0.0, 0.0);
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
  float approach = smoothstep(0.05, 0.75, ph);               // リンゴへの接近
  float contact = smoothstep(0.72, 0.82, ph);
  float preshape = smoothstep(0.05, 0.55, ph) * (1.0 - contact * 0.55);
  float apertureOn = mix(0.05, 0.30, preshape);              // 先に開いて用意する
  float apertureOff = mix(0.05, 0.30, smoothstep(0.82, 0.95, ph)); // 触れてから開く
  float aperture = mix(apertureOff, apertureOn, on) * amt;
  vec2 hand = vec2(mix(-0.36, 0.10, approach), 0.02);
  vec2 apple = vec2(0.28, 0.0);
  float fingerA = smoothstep(0.07, 0.05, length(p - hand - vec2(0.10, aperture * 0.5)));
  float fingerB = smoothstep(0.07, 0.05, length(p - hand - vec2(0.10, -aperture * 0.5)));
  float fruit = smoothstep(0.13, 0.11, length(p - apple));
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, fruit);
  col = mix(col, vec3(0.95, 0.80, 0.65), max(fingerA, fingerB));
  value = aperture;
  disp = vec3(hand.x * 0.4, 0.0, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
