// 雲の縁が暗くなるパウダー効果(GLSL)
// 光が入った直後で散乱して戻る光が少ないため縁が暗くなるパウダー効果の芯。光学的厚みtauの(1-exp(-tau))で縁の暗さを付ける。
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
uniform vec3 uColorA; // @default 0.1490, 0.2745, 0.3255
uniform vec3 uColorB; // @default 0.1647, 0.6157, 0.5608
uniform vec3 uColorC; // @default 0.9137, 0.7686, 0.4157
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
  float r2 = dot(p * 2.1, p * 2.1);
  float tau = 2.6 * sqrt(max(1.0 - r2, 0.0));                // 光学的厚み
  vec3 nrm = normalize(vec3(p * 2.1, sqrt(max(1.0 - r2, 0.001))));
  vec3 lightDir = normalize(vec3(cos(TAU * ph) * 0.75, 0.5, 0.7));
  float diffuse = 0.45 + 0.55 * max(dot(nrm, lightDir), 0.0);
  float powder = 1.0 - exp(-tau * 1.4);                      // 縁(tau小)ほど暗い
  float factor = mix(1.0, 0.45 + 0.55 * powder, on * amt);
  col = mix(colA, colB, diffuse) * factor;
  col = mix(col, colC, smoothstep(0.85, 1.0, diffuse) * 0.35);
  col *= smoothstep(1.08, 0.96, r2);
  value = factor;
  disp = vec3(0.0, 0.0, tau * 0.03);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.1490, 0.2745, 0.3255
uniform vec3 uColorB; // @default 0.1647, 0.6157, 0.5608
uniform vec3 uColorC; // @default 0.9137, 0.7686, 0.4157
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
  float r2 = dot(p * 2.1, p * 2.1);
  float tau = 2.6 * sqrt(max(1.0 - r2, 0.0));                // 光学的厚み
  vec3 nrm = normalize(vec3(p * 2.1, sqrt(max(1.0 - r2, 0.001))));
  vec3 lightDir = normalize(vec3(cos(TAU * ph) * 0.75, 0.5, 0.7));
  float diffuse = 0.45 + 0.55 * max(dot(nrm, lightDir), 0.0);
  float powder = 1.0 - exp(-tau * 1.4);                      // 縁(tau小)ほど暗い
  float factor = mix(1.0, 0.45 + 0.55 * powder, on * amt);
  col = mix(colA, colB, diffuse) * factor;
  col = mix(col, colC, smoothstep(0.85, 1.0, diffuse) * 0.35);
  col *= smoothstep(1.08, 0.96, r2);
  value = factor;
  disp = vec3(0.0, 0.0, tau * 0.03);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
