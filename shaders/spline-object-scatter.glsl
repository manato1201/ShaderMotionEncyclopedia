// スプライン沿いの配置 ― 道のリボン側
// uv.x が道の横(0..1)、uv.y が弧長(m)。轍は横位置のガウス、縁はアルファで草に溶かす。
// 配置(柵・ランタン・荷車)は three.ts / デモ側が弧長で刻む。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;

void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uRut;  // 轍(車輪の跡)の濃さ
uniform float uEdgeFade;  // 道の縁のぼかし幅(uv)
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
// 拡散+半球環境光+霧。albedo は線形色
vec3 shade(vec3 albedo, vec3 n) {
  float ndl = max(dot(n, uLightDir), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
  return albedo * (uLightColor * ndl * 0.52 + amb * 0.75);
}
vec3 applyFog(vec3 col) {
  float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f * f);
}

void main() {
  vec3 n = normalize(vNormal);
  float across = vUv.x;
  float along = vUv.y;
  vec3 dirt = mix(vec3(0.24, 0.17, 0.10), vec3(0.34, 0.26, 0.16), fbm(vec2(across * 3.0, along * 0.8)));
  dirt *= 0.82 + 0.36 * hash21(floor(vec2(across * 26.0, along * 14.0)));
  // 轍: 車輪の通る 2 本の線を暗く、中央は草が少し被る
  float rutL = exp(-pow((across - 0.30) / 0.075, 2.0));
  float rutR = exp(-pow((across - 0.70) / 0.075, 2.0));
  dirt *= 1.0 - uRut * 0.38 * max(rutL, rutR);
  float centerGrass = exp(-pow((across - 0.5) / 0.13, 2.0)) * (0.4 + 0.6 * vnoise(vec2(along * 2.2, across * 4.0)));
  dirt = mix(dirt, vec3(0.07, 0.17, 0.045), centerGrass * 0.55);
  float edge = smoothstep(0.0, uEdgeFade, across) * (1.0 - smoothstep(1.0 - uEdgeFade, 1.0, across));
  vec3 col = shade(dirt, n);
  gl_FragColor = vec4(applyFog(col), edge);
}
