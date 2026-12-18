// 砂嵐
// 横殴りの砂の筋(インスタンス 2200 本)と、視界を奪う砂の壁(fbm の半透明な板)を 1 つのシェーダーで描く。
// uMode 0 = 砂の筋(gl_InstanceID から位置を決める)、1 = 砂の壁。uOn = 0 ではどちらも消えて晴れた砂漠になる。
// 砂の筋は風速 3.5 × ループ 8 秒 = 28 = 幅 14 の 2 倍で、ループの頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・uv と行列は Three.js が渡す。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uWind;     // 風速(既定 3.5)
uniform float uMode;     // 0 = 砂の筋 / 1 = 砂の壁
varying vec2 vUv;
varying float vSeed;
varying float vDepth;
const float TAU = 6.28318530718;
float hash11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  vUv = uv;
  float phase = uTime / uLoop * TAU;
  vec3 pos = position;
  vSeed = 0.5;
  if (uMode < 0.5) {
    float i = float(gl_InstanceID);
    float s1 = hash11(i * 1.37);
    float s2 = hash11(i * 2.91 + 13.0);
    float s3 = hash11(i * 4.53 + 27.0);
    vSeed = s2;
    // 速度は全粒共通(ばらつかせるとループが合わない)。速さの違いは筋の長さで見せる
    float x = -7.0 + mod(s1 * 14.0 + uTime * uWind, 14.0);
    float y = 0.08 + s2 * 3.1 + 0.16 * sin(phase * 2.0 + s1 * TAU);
    float z = -3.2 + s3 * 5.4;
    float len = (0.5 + s3) * uOn;
    pos = vec3(x, y, z) + position * vec3(len, 1.0, 1.0);
    pos.y += position.x * 0.10 * sin(phase * 3.0 + s2 * TAU);
  }
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uDensity;  // 砂の濃さ 0..1
uniform float uMode;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vSeed;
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

void main() {
  float phase = uTime / uLoop * TAU;
  float gust = 0.55 + 0.45 * sin(phase * 2.0);   // 突風のうねり(2 周期/ループ)
  vec3 sand = mix(vec3(0.30, 0.21, 0.11), vec3(0.48, 0.35, 0.20), vSeed);
  float alpha;
  if (uMode < 0.5) {
    alpha = uOn * (0.35 + 0.65 * uDensity) * (0.6 + 0.4 * gust);
    alpha *= smoothstep(0.0, 0.75, vUv.x) * smoothstep(1.0, 0.88, vUv.x); // 尾は細く消える
  } else {
    // 砂の壁: fbm の濃淡。円運動のオフセットでループが一致する
    vec2 off = vec2(cos(phase), sin(phase)) * 0.55;
    float n = fbm(vUv * vec2(3.2, 1.6) + off + vec2(4.7, 1.3));
    float body = smoothstep(0.32, 0.78, n);
    float vfade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
    alpha = uOn * uDensity * body * vfade * (0.45 + 0.55 * gust) * 0.55;
    sand = mix(sand, vec3(0.42, 0.31, 0.18), n);
  }
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  vec3 col = mix(sand, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
