// スキニングウェイト(関節の滑らかな曲がり)(GLSL)
// 関節からの距離で決まる滑らかなウェイトで2つの骨変換を混ぜる線形ブレンドスキニングの芯。offは急な切替で段差が出る。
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
uniform vec3 uColorA; // @default 0.4863, 0.2275, 0.9294
uniform vec3 uColorB; // @default 0.7686, 0.7098, 0.9922
uniform vec3 uColorC; // @default 0.9843, 0.4431, 0.5216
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
  float jointY = 0.5;
  float width = mix(0.012, 0.34, on);                        // on: 滑らかな移行幅
  float w = smoothstep(jointY - width, jointY + width, uv.y); // 上の骨のウェイト
  float bend = (0.5 + 0.5 * sin(TAU * ph)) * 1.15 * amt;     // 肘の曲げ角
  vec2 joint = vec2(0.0, jointY - 0.5);
  vec2 rel = p - joint;
  vec2 rotated = vec2(cos(bend) * rel.x - sin(bend) * rel.y,
                      sin(bend) * rel.x + cos(bend) * rel.y) + joint;
  vec2 skinned = mix(p, rotated, w);                         // 骨変換のブレンド
  col = mix(colA, colC, w);                                  // ウェイトの色分け
  col *= 0.75 + 0.25 * smoothstep(0.02, 0.0, abs(uv.y - jointY));
  value = w;
  disp = vec3((skinned.x - p.x) * 0.6, (skinned.y - p.y) * 0.6, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.4863, 0.2275, 0.9294
uniform vec3 uColorB; // @default 0.7686, 0.7098, 0.9922
uniform vec3 uColorC; // @default 0.9843, 0.4431, 0.5216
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
  float jointY = 0.5;
  float width = mix(0.012, 0.34, on);                        // on: 滑らかな移行幅
  float w = smoothstep(jointY - width, jointY + width, uv.y); // 上の骨のウェイト
  float bend = (0.5 + 0.5 * sin(TAU * ph)) * 1.15 * amt;     // 肘の曲げ角
  vec2 joint = vec2(0.0, jointY - 0.5);
  vec2 rel = p - joint;
  vec2 rotated = vec2(cos(bend) * rel.x - sin(bend) * rel.y,
                      sin(bend) * rel.x + cos(bend) * rel.y) + joint;
  vec2 skinned = mix(p, rotated, w);                         // 骨変換のブレンド
  col = mix(colA, colC, w);                                  // ウェイトの色分け
  col *= 0.75 + 0.25 * smoothstep(0.02, 0.0, abs(uv.y - jointY));
  value = w;
  disp = vec3((skinned.x - p.x) * 0.6, (skinned.y - p.y) * 0.6, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
