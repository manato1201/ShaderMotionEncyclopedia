// 半透明レイヤーの分解(深度ピーリング)(GLSL)
// 前回抜いた深度より奥で最も手前の層を1枚ずつ剥がし、前から後ろへ透過率を更新しながら合成する深度ピーリングの芯。offは提出順のまま合成して前後が崩れる。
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
  float transmittance = 1.0;
  vec3 accum = vec3(0.0);
  float prevDepth = -1.0;
  for (int peelPass = 0; peelPass < 5; peelPass++) {
    float bestDepth = 1e9; vec3 bestCol = vec3(0.0); float bestAlpha = 0.0;
    for (int i = 0; i < 5; i++) {                            // 層の候補を走査
      float fi = float(i);
      float depth = 0.18 + 0.16 * fract(fi * 0.618);         // 提出順と深度順がずれる
      vec3 layerCol = mix(colA, colB, fi / 4.0);
      layerCol = mix(layerCol, colC, fract(fi * 0.37));
      float alpha = 0.38;
      float take = 0.0;
      if (on > 0.5) {                                        // ピーリング: 次に手前の層
        take = (depth > prevDepth && depth < bestDepth) ? 1.0 : 0.0;
      } else {                                               // off: 提出順そのまま
        take = (i == peelPass) ? 1.0 : 0.0;
      }
      if (take > 0.5) { bestDepth = depth; bestCol = layerCol; bestAlpha = alpha; }
    }
    prevDepth = bestDepth;
    float cover = smoothstep(0.42, 0.40, max(abs(p.x), abs(p.y) * 1.25));
    float a = bestAlpha * cover * amt;
    accum += transmittance * a * bestCol;                    // 前から後ろへ合成
    transmittance *= (1.0 - a);                              // 透過率を更新
  }
  col = accum + vec3(0.10, 0.11, 0.13) * transmittance;
  value = dot(accum, vec3(0.333)) + (1.0 - transmittance) * 0.5;
  disp = vec3(0.0, 0.0, (1.0 - transmittance) * 0.05);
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
  float transmittance = 1.0;
  vec3 accum = vec3(0.0);
  float prevDepth = -1.0;
  for (int peelPass = 0; peelPass < 5; peelPass++) {
    float bestDepth = 1e9; vec3 bestCol = vec3(0.0); float bestAlpha = 0.0;
    for (int i = 0; i < 5; i++) {                            // 層の候補を走査
      float fi = float(i);
      float depth = 0.18 + 0.16 * fract(fi * 0.618);         // 提出順と深度順がずれる
      vec3 layerCol = mix(colA, colB, fi / 4.0);
      layerCol = mix(layerCol, colC, fract(fi * 0.37));
      float alpha = 0.38;
      float take = 0.0;
      if (on > 0.5) {                                        // ピーリング: 次に手前の層
        take = (depth > prevDepth && depth < bestDepth) ? 1.0 : 0.0;
      } else {                                               // off: 提出順そのまま
        take = (i == peelPass) ? 1.0 : 0.0;
      }
      if (take > 0.5) { bestDepth = depth; bestCol = layerCol; bestAlpha = alpha; }
    }
    prevDepth = bestDepth;
    float cover = smoothstep(0.42, 0.40, max(abs(p.x), abs(p.y) * 1.25));
    float a = bestAlpha * cover * amt;
    accum += transmittance * a * bestCol;                    // 前から後ろへ合成
    transmittance *= (1.0 - a);                              // 透過率を更新
  }
  col = accum + vec3(0.10, 0.11, 0.13) * transmittance;
  value = dot(accum, vec3(0.333)) + (1.0 - transmittance) * 0.5;
  disp = vec3(0.0, 0.0, (1.0 - transmittance) * 0.05);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
