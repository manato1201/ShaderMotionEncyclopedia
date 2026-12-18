// ソフトパーティクル(深度フェード)
// 湯気の板が水面や岩に交わる所で、交差の深さに応じて透明度を落とす。
// 本式は深度テクスチャとの差。ここでは水面の高さと岩の球 SDF(uRocks)で近似する。
// uOn = 0 では硬く切れる(比較用)。Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
attribute vec3 aBase;
attribute float aRand;
varying float vAge;
varying float vRand;
void main() {
  vUv = uv;
  float age = fract(uTime / uLoop * 2.0 + aRand);
  vAge = age;
  vRand = aRand;
  vec3 center = aBase;
  center.y += age * age * 1.5;
  center.x += sin(age * 4.2 + aRand * 6.2831853) * 0.22 * age;
  center.z += cos(age * 3.4 + aRand * 8.0) * 0.14 * age;
  float size = mix(0.95, 1.5, pow(age, 0.75)) * (0.85 + aRand * 0.3);
  float rot = aRand * 6.2831853 + age * (aRand > 0.5 ? 0.9 : -0.9);
  vec2 corner = position.xy;
  float ca = cos(rot), sa = sin(rot);
  corner = mat2(ca, -sa, sa, ca) * corner;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 pos = center + (right * corner.x + up * corner.y) * size;
  vec3 nrm = normalize(cameraPosition - center);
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
uniform float uFadeRange;  // 交差フェードの距離(m)
uniform float uOpacity;  // 湯気の不透明度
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

uniform sampler2D uPuffTex;
uniform vec4 uRocks[4];
varying float vAge;
varying float vRand;
void main() {
  vec4 tex = texture2D(uPuffTex, vUv);
  float fadeAge = smoothstep(0.0, 0.06, vAge) * (1.0 - smoothstep(0.55, 1.0, vAge));
  // 交差フェード: 水面(y=0.34)より上ほど濃く、岩の球に近いほど薄く
  float fadeWater = smoothstep(0.0, uFadeRange, vWorld.y - 0.34);
  float dRock = 1e5;
  for (int i = 0; i < 4; i++) {
    dRock = min(dRock, length(vWorld - uRocks[i].xyz) - uRocks[i].w);
  }
  float fadeRock = smoothstep(-0.04, uFadeRange, dRock);
  float soft = min(fadeWater, fadeRock);
  float alpha = tex.a * fadeAge * uOpacity * mix(1.0, soft, uOn);
  if (alpha < 0.004) discard;
  vec3 steamCol = mix(vec3(0.50, 0.56, 0.63), vec3(0.72, 0.76, 0.82), vUv.y);
  steamCol *= 0.9 + 0.2 * vRand;
  gl_FragColor = vec4(applyFog(steamCol), alpha);
}
