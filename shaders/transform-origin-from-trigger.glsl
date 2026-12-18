// 押した場所から広がるUI遷移(GLSL)
// 拡大の原点を押したアイコンの位置に置くUI遷移の芯。原点からの相対座標をスケールで割ってカードを引くので、アイコンから広がって見える。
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
  vec2 icon = vec2(0.26, 0.30);                              // 押した場所
  vec2 origin = mix(vec2(0.5, 0.5), icon, on);               // off: 画面中心から
  float open = smoothstep(0.06, 0.38, ph) * (1.0 - smoothstep(0.80, 0.98, ph));
  float scale = mix(0.12, 1.0, open) * amt;
  vec2 q = origin + (uv - origin) / max(scale, 0.001);       // 原点基準の逆変換
  float card = smoothstep(0.34, 0.33, max(abs(q.x - 0.5) * 1.2, abs(q.y - 0.5)));
  float iconMask = smoothstep(0.055, 0.045, length(uv - icon));
  col = mix(colA, colB, uv.y);
  col = mix(col, vec3(0.96, 0.95, 0.92), card * clamp(open * 2.0, 0.0, 1.0));
  col = mix(col, colC, iconMask);
  value = card * 0.6 + open * 0.4;
  disp = vec3((origin.x - 0.5) * (1.0 - scale), (origin.y - 0.5) * (1.0 - scale), 0.0);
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
  vec2 icon = vec2(0.26, 0.30);                              // 押した場所
  vec2 origin = mix(vec2(0.5, 0.5), icon, on);               // off: 画面中心から
  float open = smoothstep(0.06, 0.38, ph) * (1.0 - smoothstep(0.80, 0.98, ph));
  float scale = mix(0.12, 1.0, open) * amt;
  vec2 q = origin + (uv - origin) / max(scale, 0.001);       // 原点基準の逆変換
  float card = smoothstep(0.34, 0.33, max(abs(q.x - 0.5) * 1.2, abs(q.y - 0.5)));
  float iconMask = smoothstep(0.055, 0.045, length(uv - icon));
  col = mix(colA, colB, uv.y);
  col = mix(col, vec3(0.96, 0.95, 0.92), card * clamp(open * 2.0, 0.0, 1.0));
  col = mix(col, colC, iconMask);
  value = card * 0.6 + open * 0.4;
  disp = vec3((origin.x - 0.5) * (1.0 - scale), (origin.y - 0.5) * (1.0 - scale), 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
