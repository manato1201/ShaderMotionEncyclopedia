// 雪の足跡と轍(変形)
// 跡テクスチャ(R=深さ、G=出現順序)を頂点で読み、進度 uProgress まで沈める。
// 法線は深さの勾配から作り直し、凹みは青い影で読ませる。
// uOn = 0 では跡が残らない(比較用)。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform sampler2D uTrailTex;
uniform float uProgress;
uniform float uDepth;
uniform float uOn;
varying float vPrint;
void main() {
  vUv = uv;
  vec3 pos = position;
  vec4 trail = texture2D(uTrailTex, uv);
  float appear = smoothstep(trail.g, trail.g + 0.035, uProgress) * (1.0 - smoothstep(0.9, 1.0, uProgress));
  float depthHere = trail.r * appear * uOn;
  pos.y -= depthHere * uDepth;
  vPrint = depthHere;
  float e = 0.012;
  float dx = texture2D(uTrailTex, uv + vec2(e, 0.0)).r - texture2D(uTrailTex, uv - vec2(e, 0.0)).r;
  float dz = texture2D(uTrailTex, uv + vec2(0.0, e)).r - texture2D(uTrailTex, uv - vec2(0.0, e)).r;
  vec3 nrm = normalize(vec3(dx * uDepth * 6.0 * appear * uOn, 1.0, -dz * uDepth * 6.0 * appear * uOn));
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
uniform float uDepth;  // 跡の深さ(m)
uniform float uSparkle;  // 雪のきらめきの強さ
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

varying float vPrint;
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 n = normalize(vNormal);
  // 雪: 青みのある白+風の筋
  float sastrugi = vnoise(vec2(vWorld.x * 1.4, vWorld.z * 7.0));
  vec3 snowCol = mix(vec3(0.72, 0.78, 0.88), vec3(0.88, 0.91, 0.96), sastrugi);
  snowCol *= 0.94 + 0.10 * fbm(vWorld.xz * 2.2);
  // 凹みは青い影
  snowCol = mix(snowCol, vec3(0.42, 0.52, 0.72), clamp(vPrint * 1.15, 0.0, 0.85));
  vec3 col = shade(snowCol, n);
  // きらめき: 視線で変わる粒
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float glint = pow(hash21(floor(vWorld.xz * 90.0) + floor(viewDir.xz * 10.0)), 28.0);
  col += vec3(1.0) * glint * uSparkle * (1.0 - vPrint) * 1.4;
  gl_FragColor = vec4(applyFog(col), 1.0);
}
