// バレットタイム(止まった瞬間をカメラが巡る)(GLSL)
// 被写体の時刻とカメラの時刻を分離するバレットタイムの芯。onは被写体時刻を凍結し、カメラ角度だけが巡る。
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
  float subjectPh = mix(ph, 0.35, on);                       // 被写体だけ止める
  float camAngle = TAU * ph;                                 // カメラは巡り続ける
  vec2 subject = vec2(mix(-0.34, 0.34, subjectPh),
                      -0.05 + 0.42 * sin(subjectPh * 3.14159)); // 跳躍の頂点で凍結
  float disc = smoothstep(0.14, 0.12, length(p - subject));
  float parallax = fract(uv.x + cos(camAngle) * 0.22);       // 背景だけ視差で流れる
  float pillars = smoothstep(0.10, 0.06, abs(parallax - 0.5));
  float debris = smoothstep(0.05, 0.03, length(p - subject - vec2(0.22, 0.16)));
  col = mix(colA, colB, uv.y);
  col = mix(col, colB * 0.55, pillars * 0.7);
  col = mix(col, colC, max(disc, debris));
  value = disc + 0.5 + 0.5 * cos(camAngle);
  disp = vec3(sin(camAngle) * 0.18 * amt, 0.0, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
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
  float subjectPh = mix(ph, 0.35, on);                       // 被写体だけ止める
  float camAngle = TAU * ph;                                 // カメラは巡り続ける
  vec2 subject = vec2(mix(-0.34, 0.34, subjectPh),
                      -0.05 + 0.42 * sin(subjectPh * 3.14159)); // 跳躍の頂点で凍結
  float disc = smoothstep(0.14, 0.12, length(p - subject));
  float parallax = fract(uv.x + cos(camAngle) * 0.22);       // 背景だけ視差で流れる
  float pillars = smoothstep(0.10, 0.06, abs(parallax - 0.5));
  float debris = smoothstep(0.05, 0.03, length(p - subject - vec2(0.22, 0.16)));
  col = mix(colA, colB, uv.y);
  col = mix(col, colB * 0.55, pillars * 0.7);
  col = mix(col, colC, max(disc, debris));
  value = disc + 0.5 + 0.5 * cos(camAngle);
  disp = vec3(sin(camAngle) * 0.18 * amt, 0.0, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
