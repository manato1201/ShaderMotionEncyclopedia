// 反応拡散の斑点模様(グレイ・スコット)(GLSL)
// Gray-Scottの更新式(拡散ラプラシアン+U V^2反応+供給F・除去k)の芯。実運用ではピンポンテクスチャでこの1ステップを繰り返し積分する。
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
uniform vec3 uColorA; // @default 0.6157, 0.3059, 0.8667
uniform vec3 uColorB; // @default 0.2980, 0.7882, 0.9412
uniform vec3 uColorC; // @default 0.9725, 0.9765, 0.9804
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
  float e = 0.012;
  float seedC = smoothstep(0.62, 0.78, noise2(uv * 7.0));
  float seedX = smoothstep(0.62, 0.78, noise2((uv + vec2(e, 0.0)) * 7.0))
              + smoothstep(0.62, 0.78, noise2((uv - vec2(e, 0.0)) * 7.0));
  float seedY = smoothstep(0.62, 0.78, noise2((uv + vec2(0.0, e)) * 7.0))
              + smoothstep(0.62, 0.78, noise2((uv - vec2(0.0, e)) * 7.0));
  float lapV = (seedX + seedY - 4.0 * seedC);                // 5点ラプラシアン
  float U = 1.0 - seedC * 0.5; float V = seedC * 0.5;
  float F = 0.037; float K = 0.060;                          // 斑点が分裂する領域
  float Du = 0.16; float Dv = 0.08;
  for (int i = 0; i < 16; i++) {                             // 反応項のサブステップ
    float uvv = U * V * V;
    U += (Du * (-lapV) - uvv + F * (1.0 - U)) * 0.35;
    V += (Dv * lapV + uvv - (F + K) * V) * 0.35;
    U = clamp(U, 0.0, 1.0); V = clamp(V, 0.0, 1.0);
  }
  float grown = clamp(V * (0.7 + 0.6 * ph) * amt, 0.0, 1.0);
  float shown = mix(0.18, grown, on);                        // off: 均一な濃度
  col = mix(colA, colB, shown);
  col = mix(col, colC, smoothstep(0.45, 0.75, shown));
  value = shown;
  disp = vec3(0.0, 0.0, shown * 0.05);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.6157, 0.3059, 0.8667
uniform vec3 uColorB; // @default 0.2980, 0.7882, 0.9412
uniform vec3 uColorC; // @default 0.9725, 0.9765, 0.9804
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
  float e = 0.012;
  float seedC = smoothstep(0.62, 0.78, noise2(uv * 7.0));
  float seedX = smoothstep(0.62, 0.78, noise2((uv + vec2(e, 0.0)) * 7.0))
              + smoothstep(0.62, 0.78, noise2((uv - vec2(e, 0.0)) * 7.0));
  float seedY = smoothstep(0.62, 0.78, noise2((uv + vec2(0.0, e)) * 7.0))
              + smoothstep(0.62, 0.78, noise2((uv - vec2(0.0, e)) * 7.0));
  float lapV = (seedX + seedY - 4.0 * seedC);                // 5点ラプラシアン
  float U = 1.0 - seedC * 0.5; float V = seedC * 0.5;
  float F = 0.037; float K = 0.060;                          // 斑点が分裂する領域
  float Du = 0.16; float Dv = 0.08;
  for (int i = 0; i < 16; i++) {                             // 反応項のサブステップ
    float uvv = U * V * V;
    U += (Du * (-lapV) - uvv + F * (1.0 - U)) * 0.35;
    V += (Dv * lapV + uvv - (F + K) * V) * 0.35;
    U = clamp(U, 0.0, 1.0); V = clamp(V, 0.0, 1.0);
  }
  float grown = clamp(V * (0.7 + 0.6 * ph) * amt, 0.0, 1.0);
  float shown = mix(0.18, grown, on);                        // off: 均一な濃度
  col = mix(colA, colB, shown);
  col = mix(col, colC, smoothstep(0.45, 0.75, shown));
  value = shown;
  disp = vec3(0.0, 0.0, shown * 0.05);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
