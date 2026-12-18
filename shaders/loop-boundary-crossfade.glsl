// ループの継ぎ目を溶かすクロスフェード(GLSL)
// ループ尾と頭の姿勢を重ね区間でアルファ混合し、跳びを二重像へ置き換えるクロスフェードの芯。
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
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.9020, 0.2235, 0.2745
uniform vec3 uColorB; // @default 0.9451, 0.9804, 0.5490
uniform vec3 uColorC; // @default 0.2706, 0.4824, 0.6157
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
  float winLen = 0.16;                                       // 重ね区間の長さ
  float w = smoothstep(1.0 - winLen, 1.0, ph) * on;          // 尾で頭が溶け込む重み
  vec2 poseTail = vec2(0.34, 0.10 * sin(TAU * ph));          // 終わりの姿勢
  vec2 poseHead = vec2(-0.34, 0.0);                          // 始まりの姿勢
  vec2 poseNow = vec2(mix(-0.34, 0.34, ph), 0.10 * sin(TAU * ph));
  float dNow = smoothstep(0.15, 0.13, length(p - poseNow));
  float dHead = smoothstep(0.15, 0.13, length(p - poseHead));
  float mask = (w > 0.001) ? max(dNow * (1.0 - w), dHead * w) : dNow;
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, clamp(mask, 0.0, 1.0));
  value = w + mask * 0.5;
  disp = vec3(mix(poseNow.x, poseHead.x, w) * 0.4, 0.0, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.9020, 0.2235, 0.2745
uniform vec3 uColorB; // @default 0.9451, 0.9804, 0.5490
uniform vec3 uColorC; // @default 0.2706, 0.4824, 0.6157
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
  float winLen = 0.16;                                       // 重ね区間の長さ
  float w = smoothstep(1.0 - winLen, 1.0, ph) * on;          // 尾で頭が溶け込む重み
  vec2 poseTail = vec2(0.34, 0.10 * sin(TAU * ph));          // 終わりの姿勢
  vec2 poseHead = vec2(-0.34, 0.0);                          // 始まりの姿勢
  vec2 poseNow = vec2(mix(-0.34, 0.34, ph), 0.10 * sin(TAU * ph));
  float dNow = smoothstep(0.15, 0.13, length(p - poseNow));
  float dHead = smoothstep(0.15, 0.13, length(p - poseHead));
  float mask = (w > 0.001) ? max(dNow * (1.0 - w), dHead * w) : dNow;
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, clamp(mask, 0.0, 1.0));
  value = w + mask * 0.5;
  disp = vec3(mix(poseNow.x, poseHead.x, w) * 0.4, 0.0, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
