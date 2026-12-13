// 面ごとに分解
// 面ごとの法線 aFaceNormal の向きへ、各面を同じ距離だけずらす。uExplode = 0 で一体。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通の値を渡す。

//== vertex ==
attribute vec3 aFaceNormal;
uniform float uExplode;
uniform float uDist;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
varying float vExplode;

void main() {
  vExplode = uExplode;
  vec3 pos = position + aFaceNormal * (uExplode * uDist);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * aFaceNormal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform vec3 uBaseColor;
uniform vec3 uAccentColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
vec3 shade(vec3 base, float accentMix) {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uAccentColor * accentMix;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}

varying float vExplode;
void main() {
  gl_FragColor = vec4(shade(uBaseColor, vExplode * 0.10), 1.0);
}
