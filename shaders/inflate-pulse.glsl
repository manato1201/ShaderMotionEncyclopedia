// 拍動する膨らみ
// 頂点を法線方向へ、sin で揺れる量だけ押し出す。uOn = 0 で静止(比較用)。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;
uniform float uOn;
uniform float uAmp;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
varying float vPulse;

void main() {
  float pulse = 0.5 + 0.5 * sin(6.2831853 * uTime / 2.0);  // 周期 2 秒、0..1
  vPulse = pulse * uOn;
  vec3 pos = position + normal * (uAmp * uOn * pulse);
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

varying float vPulse;
void main() {
  gl_FragColor = vec4(shade(uBaseColor, vPulse * 0.18), 1.0);
}
