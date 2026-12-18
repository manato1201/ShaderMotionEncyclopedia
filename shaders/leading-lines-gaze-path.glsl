// 誘導線で視線を主役へ運ぶ構図(GLSL)
// 手すりや柱列の線を消失点へ集め、視線を主役へ運ぶ誘導線の芯。点と直線の距離で線の光を描く。offは線の向きがばらばら。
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
uniform vec3 uColorA; // @default 1.0000, 0.8196, 0.4000
uniform vec3 uColorB; // @default 0.9373, 0.2784, 0.4353
uniform vec3 uColorC; // @default 0.0667, 0.5412, 0.6980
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
  vec2 subject = vec2(0.08, 0.06);                           // 主役=消失点
  float glow = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 edge = vec2((fi < 2.0) ? -0.55 : 0.55, (fract(fi * 0.5) < 0.25) ? -0.45 : 0.45);
    vec2 aimOff = edge + vec2(sin(fi * 2.4) * 0.5, cos(fi * 1.9) * 0.4);
    vec2 aim = mix(aimOff, subject, on);                     // on: 全線が主役へ集まる
    vec2 dir = normalize(aim - edge);
    vec2 rel = p - edge;
    float along = clamp(dot(rel, dir), 0.0, length(aim - edge));
    float distLine = length(rel - dir * along);              // 点と線分の距離
    glow += exp(-distLine * 55.0) * (0.6 + 0.4 * sin((along * 4.0 - ph * 2.0) * TAU)); // 光が線に沿って主役へ流れる
  }
  float hero = smoothstep(0.11, 0.09, length(p - subject));
  col = mix(colA, colB, uv.y);
  col += colC * clamp(glow, 0.0, 1.0) * 0.75 * amt;
  col = mix(col, vec3(1.0), hero);
  value = clamp(glow, 0.0, 1.0) + hero * 0.5;
  disp = vec3(0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 1.0000, 0.8196, 0.4000
uniform vec3 uColorB; // @default 0.9373, 0.2784, 0.4353
uniform vec3 uColorC; // @default 0.0667, 0.5412, 0.6980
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
  vec2 subject = vec2(0.08, 0.06);                           // 主役=消失点
  float glow = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 edge = vec2((fi < 2.0) ? -0.55 : 0.55, (fract(fi * 0.5) < 0.25) ? -0.45 : 0.45);
    vec2 aimOff = edge + vec2(sin(fi * 2.4) * 0.5, cos(fi * 1.9) * 0.4);
    vec2 aim = mix(aimOff, subject, on);                     // on: 全線が主役へ集まる
    vec2 dir = normalize(aim - edge);
    vec2 rel = p - edge;
    float along = clamp(dot(rel, dir), 0.0, length(aim - edge));
    float distLine = length(rel - dir * along);              // 点と線分の距離
    glow += exp(-distLine * 55.0) * (0.6 + 0.4 * sin((along * 4.0 - ph * 2.0) * TAU)); // 光が線に沿って主役へ流れる
  }
  float hero = smoothstep(0.11, 0.09, length(p - subject));
  col = mix(colA, colB, uv.y);
  col += colC * clamp(glow, 0.0, 1.0) * 0.75 * amt;
  col = mix(col, vec3(1.0), hero);
  value = clamp(glow, 0.0, 1.0) + hero * 0.5;
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
