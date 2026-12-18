// 形にめり込まない粒子の押し戻し(SDF 衝突)(GLSL)
// 符号付き距離dとその勾配方向へ、めり込み量(max(0,余白-d))だけ押し戻すSDF衝突の芯。offは通り抜ける。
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
  vec2 flowPos = vec2(fract(uv.x + ph) - 0.5, p.y + 0.08 * sin(TAU * (uv.x + ph)));
  float ringR = 0.26; float tubeR = 0.11;                    // トーラス断面(輪)のSDF
  float d = abs(length(flowPos) - ringR) - tubeR;            // 符号付き距離
  vec2 grad = flowPos / max(length(flowPos), 0.001) * sign(length(flowPos) - ringR); // 勾配=押し戻し方向
  float margin = 0.03;
  float pushAmt = max(margin - d, 0.0) * on * amt;           // めり込み量
  vec2 pushed = flowPos + grad * pushAmt;
  float inside = smoothstep(0.01, -0.01, d);
  float particle = smoothstep(0.05, 0.03, length(p - pushed));
  col = mix(colA, colB, clamp(d * 2.0 + 0.5, 0.0, 1.0));
  col = mix(col, colC, inside * 0.8);
  col = mix(col, vec3(1.0), particle);
  value = pushAmt * 4.0 + inside * 0.3;
  disp = vec3(grad.x * pushAmt, grad.y * pushAmt, 0.0);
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
  vec2 flowPos = vec2(fract(uv.x + ph) - 0.5, p.y + 0.08 * sin(TAU * (uv.x + ph)));
  float ringR = 0.26; float tubeR = 0.11;                    // トーラス断面(輪)のSDF
  float d = abs(length(flowPos) - ringR) - tubeR;            // 符号付き距離
  vec2 grad = flowPos / max(length(flowPos), 0.001) * sign(length(flowPos) - ringR); // 勾配=押し戻し方向
  float margin = 0.03;
  float pushAmt = max(margin - d, 0.0) * on * amt;           // めり込み量
  vec2 pushed = flowPos + grad * pushAmt;
  float inside = smoothstep(0.01, -0.01, d);
  float particle = smoothstep(0.05, 0.03, length(p - pushed));
  col = mix(colA, colB, clamp(d * 2.0 + 0.5, 0.0, 1.0));
  col = mix(col, colC, inside * 0.8);
  col = mix(col, vec3(1.0), particle);
  value = pushAmt * 4.0 + inside * 0.3;
  disp = vec3(grad.x * pushAmt, grad.y * pushAmt, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
