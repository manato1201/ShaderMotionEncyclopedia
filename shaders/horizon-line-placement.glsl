// 地平線は目の高さに置く(GLSL)
// 地平線(アイレベル)がカメラの目の高さに現れる投影の芯。カメラ高さが変わると人物の頭が線の上下どちらへ出るかで高さが読める。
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
  float eyeH = 1.6;                                          // 目の高さ
  float camH = mix(0.5, 2.7, 0.5 + 0.5 * sin(TAU * ph));     // カメラの上下
  float horizonY = 0.5 + (eyeH - camH) * 0.16;              // 画面上の地平線
  float sea = smoothstep(horizonY, horizonY - 0.01, uv.y);
  col = mix(colB, colA, sea);                                // 空と海
  float headY = 0.5 + (1.7 - camH) * 0.16;                   // 人物の頭(1.7m)
  float person = smoothstep(0.05, 0.04, length(uv - vec2(0.38, headY)));
  float lampY = 0.5 + (3.2 - camH) * 0.16;
  float lamp = smoothstep(0.04, 0.03, length(uv - vec2(0.66, lampY)));
  col = mix(col, colC, max(person, lamp));
  float eyeLine = smoothstep(0.006, 0.0, abs(uv.y - horizonY)) * on;
  col = mix(col, vec3(1.0), eyeLine);                        // on: 目線の線を引く
  value = horizonY + eyeLine + on * 0.2;
  disp = vec3(0.0, (camH - eyeH) * 0.08 * amt, 0.0);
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
  float eyeH = 1.6;                                          // 目の高さ
  float camH = mix(0.5, 2.7, 0.5 + 0.5 * sin(TAU * ph));     // カメラの上下
  float horizonY = 0.5 + (eyeH - camH) * 0.16;              // 画面上の地平線
  float sea = smoothstep(horizonY, horizonY - 0.01, uv.y);
  col = mix(colB, colA, sea);                                // 空と海
  float headY = 0.5 + (1.7 - camH) * 0.16;                   // 人物の頭(1.7m)
  float person = smoothstep(0.05, 0.04, length(uv - vec2(0.38, headY)));
  float lampY = 0.5 + (3.2 - camH) * 0.16;
  float lamp = smoothstep(0.04, 0.03, length(uv - vec2(0.66, lampY)));
  col = mix(col, colC, max(person, lamp));
  float eyeLine = smoothstep(0.006, 0.0, abs(uv.y - horizonY)) * on;
  col = mix(col, vec3(1.0), eyeLine);                        // on: 目線の線を引く
  value = horizonY + eyeLine + on * 0.2;
  disp = vec3(0.0, (camH - eyeH) * 0.08 * amt, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
