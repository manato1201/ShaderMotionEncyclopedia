// シールドバリア
// 人物を包む球面バリアに光弾が当たり、波紋が広がる。off はバリアなしで弾が届く。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・normal・uv と行列は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uIntensity;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}
vec3 applyFog(vec3 col) {
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}

float hexLine(vec2 p) {
  p = abs(p);
  float d = max(dot(p, vec2(0.8660254, 0.5)), p.y);
  return smoothstep(0.46, 0.5, d);
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fres = pow(1.0 - abs(dot(N, V)), 2.4);
  // 六角格子(球面の uv に貼る)
  vec2 hp = vUv * vec2(28.0, 14.0);
  vec2 hc = fract(hp) - 0.5;
  float hex = hexLine(hc) * 0.35;
  // 弾の衝突波紋: 2 発、衝突時刻から測る
  float ripple = 0.0;
  vec3 hitA = normalize(vec3(0.85, 0.35, 0.55));
  vec3 hitB = normalize(vec3(-0.7, 0.55, 0.6));
  float ageA = mod(uTime - 0.9, uLoop);
  float ageB = mod(uTime - 2.9, uLoop);
  float dA = acos(clamp(dot(N, hitA), -1.0, 1.0));
  float dB = acos(clamp(dot(N, hitB), -1.0, 1.0));
  ripple += sin(dA * 34.0 - ageA * 22.0) * exp(-dA * 2.6) * exp(-ageA * 2.8) * step(ageA, 1.2);
  ripple += sin(dB * 34.0 - ageB * 22.0) * exp(-dB * 2.6) * exp(-ageB * 2.8) * step(ageB, 1.2);
  ripple = max(ripple, 0.0);
  float pulse = 0.85 + 0.15 * sin(phase * 2.0);
  float glow = (fres * 1.5 + hex * (0.25 + fres) + ripple * 1.6) * pulse * uIntensity;
  vec3 col = mix(uColorB, uColorA, clamp(fres + ripple, 0.0, 1.0)) * glow;
  float alpha = clamp((0.06 + fres * 0.75 + hex * 0.18 + ripple * 0.7) * uOn, 0.0, 0.95);
  gl_FragColor = vec4(col * uOn, alpha);
}
