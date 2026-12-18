// 植生の距離フェード
// インスタンスの根元とカメラの距離でフェード量を決め、縮小+ディザ(discard)で現す。
// uOn = 0 では境目で突然現れるポップイン(比較用)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uFadeDist;
uniform float uFadeBand;
attribute float aRand;
attribute float aTint;
varying float vFade;
varying float vTint;
varying float vY;
void main() {
  vUv = uv;
  vec4 root4 = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float dist = distance(cameraPosition, (modelMatrix * root4).xyz);
  float fade = 1.0 - smoothstep(uFadeDist - uFadeBand * 0.5, uFadeDist + uFadeBand * 0.5, dist);
  float hard = step(dist, uFadeDist);
  float grow = mix(hard, mix(0.25, 1.0, fade), uOn);
  vFade = mix(hard, fade, uOn);
  vTint = aTint;
  vY = clamp(position.y * 2.2, 0.0, 1.0);
  vec3 local = position * grow;
  float phase = uTime / uLoop * 6.28318530718;
  local.x += sin(phase * 2.0 + aRand * 6.2831853) * 0.012 * vY;
  vec4 inst = instanceMatrix * vec4(local, 1.0);
  vec3 pos = inst.xyz;
  vec3 nrm = normalize(mat3(instanceMatrix) * normal);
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
uniform float uFadeDist;  // フェードの中心距離(m)
uniform float uFadeBand;  // フェード帯の幅(m)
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

varying float vFade;
varying float vTint;
varying float vY;
void main() {
  // ディザ: フェード量に応じてピクセルを捨てる(半透明にしない)
  if (uOn > 0.5 && hash21(gl_FragCoord.xy) > vFade) discard;
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 rootCol = mix(vec3(0.03, 0.09, 0.025), vec3(0.02, 0.06, 0.02), vTint);
  vec3 tipCol = mix(vec3(0.14, 0.30, 0.06), vec3(0.07, 0.20, 0.05), vTint);
  vec3 albedo = mix(rootCol, tipCol, vY);
  vec3 col = shade(albedo, vec3(n.x * 0.35, 0.92, n.z * 0.35));
  gl_FragColor = vec4(applyFog(col), 1.0);
}
