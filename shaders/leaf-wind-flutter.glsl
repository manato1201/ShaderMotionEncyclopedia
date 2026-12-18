// 葉のはためき
// 枝全体の低周波の揺れに、葉 1 枚ごとの高周波のはためき(葉柄を軸に回転)を重ねる。
// 位相は葉ごとの乱数 aRand でずらし、法線も揺らして光をちらつかせる。
// uOn = 0 では静止する(比較用)。Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uFlutter;
uniform float uFreq;
attribute float aRand;
varying float vRand;
varying float vShade;
void main() {
  vUv = uv;
  vRand = aRand;
  vec4 root4 = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float phase = uTime / uLoop * 6.28318530718;
  // 葉のはためき: 葉柄(根元)を軸に、先ほど大きく回す
  float flap = sin(phase * uFreq + aRand * 6.2831853 + root4.x * 1.4) * 0.55 * uFlutter * uOn;
  float ca = cos(flap * uv.y), sa = sin(flap * uv.y);
  vec3 local = position;
  local = vec3(local.x, local.y * ca - local.z * sa, local.y * sa + local.z * ca);
  vShade = 0.5 + 0.5 * sin(phase * uFreq + aRand * 6.2831853 + 1.2);
  vec4 inst = instanceMatrix * vec4(local, 1.0);
  vec3 pos = inst.xyz;
  // 枝の揺れ: 高い所ほど、ゆっくり大きく
  float sway = sin(phase + root4.y * 0.8) * 0.045 * uOn;
  pos.x += sway * max(root4.y - 1.2, 0.0);
  pos.z += cos(phase + root4.x) * 0.02 * uOn * max(root4.y - 1.2, 0.0);
  vec3 nrm = normalize(mat3(instanceMatrix) * normal);
  nrm = normalize(nrm + vec3(sa * 0.6, 0.0, ca * 0.3) * uOn);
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
uniform float uFlutter;  // 葉のはためきの強さ
uniform float uFreq;  // 1 ループのはためき回数(整数)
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

varying float vRand;
varying float vShade;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  float across = abs(vUv.x - 0.5) * 2.0;
  vec3 albedo = mix(vec3(0.035, 0.13, 0.035), vec3(0.11, 0.28, 0.06), vUv.y);
  albedo *= 0.82 + 0.36 * vRand;
  float vein = exp(-pow(across / 0.07, 2.0));
  albedo *= 1.0 - 0.22 * vein;
  vec3 col = shade(albedo, n);
  col *= 0.88 + 0.24 * vShade * uOn; // はためきの光のちらつき
  gl_FragColor = vec4(applyFog(col), 1.0);
}
