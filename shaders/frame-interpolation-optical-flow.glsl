// オプティカルフロー補間(中間フレーム生成)(GLSL)
// 推定した動きベクトル(flow)で前後フレームを中間時刻へワープして混ぜるオプティカルフロー補間の芯。offは近いフレームをそのまま出す零次ホールド。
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
  vec2 flow = vec2(0.38, 0.06) * amt;                        // 1フレーム分の移動量
  float alpha = fract(ph * 4.0);                             // 中間時刻 0..1
  vec2 c0 = vec2(0.30, 0.48); vec2 c1 = c0 + flow;           // 前フレーム/次フレームの円盤
  vec2 q0 = uv - flow * alpha;                               // 前フレームを alpha 進める
  vec2 q1 = uv + flow * (1.0 - alpha);                       // 次フレームを戻す
  float d0 = smoothstep(0.16, 0.14, length(q0 - c0));
  float d1 = smoothstep(0.16, 0.14, length(q1 - c1));
  float interp = (1.0 - alpha) * d0 + alpha * d1;
  float hold = (alpha < 0.5) ? smoothstep(0.16, 0.14, length(uv - c0))
                             : smoothstep(0.16, 0.14, length(uv - c1));
  float mask = mix(hold, interp, on);
  col = mix(colA, colC, mask);
  col = mix(col, colB, smoothstep(0.02, 0.0, abs(uv.y - 0.20)) * 0.6); // 地面の線
  value = mask;
  disp = vec3(flow.x * (alpha - 0.5) * 0.25 * on, 0.0, 0.0);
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
  vec2 flow = vec2(0.38, 0.06) * amt;                        // 1フレーム分の移動量
  float alpha = fract(ph * 4.0);                             // 中間時刻 0..1
  vec2 c0 = vec2(0.30, 0.48); vec2 c1 = c0 + flow;           // 前フレーム/次フレームの円盤
  vec2 q0 = uv - flow * alpha;                               // 前フレームを alpha 進める
  vec2 q1 = uv + flow * (1.0 - alpha);                       // 次フレームを戻す
  float d0 = smoothstep(0.16, 0.14, length(q0 - c0));
  float d1 = smoothstep(0.16, 0.14, length(q1 - c1));
  float interp = (1.0 - alpha) * d0 + alpha * d1;
  float hold = (alpha < 0.5) ? smoothstep(0.16, 0.14, length(uv - c0))
                             : smoothstep(0.16, 0.14, length(uv - c1));
  float mask = mix(hold, interp, on);
  col = mix(colA, colC, mask);
  col = mix(col, colB, smoothstep(0.02, 0.0, abs(uv.y - 0.20)) * 0.6); // 地面の線
  value = mask;
  disp = vec3(flow.x * (alpha - 0.5) * 0.25 * on, 0.0, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
