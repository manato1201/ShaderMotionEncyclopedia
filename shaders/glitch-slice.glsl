// 横ずれのグリッチ登場
// 高さの帯ごとに、切り替え回数で変わる乱数の量だけ頂点を左右へずらす。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;
uniform float uAmp;
uniform float uBand;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
varying float vGlitch;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  float band = clamp(floor((position.y + 0.575) / uBand), 0.0, 11.0);  // 上端の頂点も 12 本目に入れる
  float stepT = floor(uTime * 8.0);
  float r = hash21(vec2(band, stepT));
  float shift = (r - 0.5) * 2.0 * uAmp;
  if (r > 0.92) shift *= 2.2;
  vGlitch = clamp(abs(shift) / max(uAmp, 1e-4), 0.0, 1.0);
  vec3 pos = position + vec3(shift, 0.0, 0.0);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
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

varying float vGlitch;
void main() {
  gl_FragColor = vec4(shade(uBaseColor, vGlitch * 0.30), 1.0);
}
