// 挿入画(手元の寄り)(GLSL)
// 全景から手元の細部へカットして寄る挿入画の芯。寄り区間だけサンプル座標を時計中心へ拡大し、細部と時刻を読ませる。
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
  float insert = smoothstep(0.38, 0.46, ph) * (1.0 - smoothstep(0.70, 0.78, ph));
  float zoom = mix(1.0, 3.2, insert * on);                   // off: 寄らない
  vec2 clockC = vec2(0.62, 0.42);
  vec2 q = clockC + (uv - clockC) / zoom;                    // 寄りのサンプル座標
  float face = smoothstep(0.13, 0.12, length(q - clockC));
  float handAng = TAU * fract(ph * 2.0);
  vec2 handTip = clockC + vec2(sin(handAng), cos(handAng)) * 0.09;
  float hand = smoothstep(0.012, 0.006, length(q - mix(clockC, handTip, 0.5)));
  float key = smoothstep(0.05, 0.04, length(q - vec2(0.40, 0.36)));
  col = mix(colA, colB, q.y);
  col = mix(col, vec3(0.95, 0.93, 0.85), face);
  col = mix(col, colC, max(hand, key));
  value = zoom * 0.3 + face * 0.4;
  disp = vec3(0.0, 0.0, (zoom - 1.0) * 0.04 * amt);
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
  float insert = smoothstep(0.38, 0.46, ph) * (1.0 - smoothstep(0.70, 0.78, ph));
  float zoom = mix(1.0, 3.2, insert * on);                   // off: 寄らない
  vec2 clockC = vec2(0.62, 0.42);
  vec2 q = clockC + (uv - clockC) / zoom;                    // 寄りのサンプル座標
  float face = smoothstep(0.13, 0.12, length(q - clockC));
  float handAng = TAU * fract(ph * 2.0);
  vec2 handTip = clockC + vec2(sin(handAng), cos(handAng)) * 0.09;
  float hand = smoothstep(0.012, 0.006, length(q - mix(clockC, handTip, 0.5)));
  float key = smoothstep(0.05, 0.04, length(q - vec2(0.40, 0.36)));
  col = mix(colA, colB, q.y);
  col = mix(col, vec3(0.95, 0.93, 0.85), face);
  col = mix(col, colC, max(hand, key));
  value = zoom * 0.3 + face * 0.4;
  disp = vec3(0.0, 0.0, (zoom - 1.0) * 0.04 * amt);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
