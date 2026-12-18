// 汀の泡(波打ち際)― 水面側
// 汀の位置 shore(x,t) からの距離で泡の帯を作り、ノイズで崩して粒を散らす。
// 水は浅い所ほど明るく透明に。uOn = 0 では泡なしの硬い境目(比較用)。
// Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
uniform float uWave;
void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  float phase = uTime / uLoop * 6.28318530718;
  float shoreWave = sin(phase * 2.0 + pos.x * 0.45) * uWave;
  pos.y += 0.012 * sin(pos.x * 2.4 + phase * 2.0) * smoothstep(0.4, 1.6, pos.z - shoreWave);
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
uniform float uFoam;  // 泡の強さ
uniform float uWave;  // 汀が前後する振幅(m)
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
  float phase = uTime / uLoop * TAU;
  vec3 n = normalize(vNormal);
  float shore = sin(phase * 2.0 + vWorld.x * 0.45) * uWave;
  float d = vWorld.z - shore; // 汀からの距離(海側が正)
  // 水の色: 浅い所は明るい青緑、深い所は濃い青
  vec3 shallow = vec3(0.05, 0.32, 0.36);
  vec3 deep = vec3(0.008, 0.11, 0.24);
  vec3 water = mix(shallow, deep, smoothstep(0.0, 2.6, d));
  water *= 0.9 + 0.2 * vnoise(vWorld.xz * 3.0 + vec2(cos(phase), sin(phase)) * 0.7);
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  water = mix(water, vec3(0.45, 0.62, 0.74), fres * 0.55);
  vec3 col = shade(water, n);
  col += vec3(1.0, 0.97, 0.9) * pow(max(dot(reflect(-uLightDir, n), viewDir), 0.0), 120.0) * 0.9;
  // 泡: 汀の帯+引く波の筋+粒。ノイズで崩す
  float breakup = fbm(vWorld.xz * 2.6 + vec2(cos(phase), sin(phase)) * 0.9);
  float band = exp(-pow((d - 0.10) / 0.30, 2.0));
  float streaks = exp(-pow((d - 0.75) / 0.20, 2.0)) * 0.6
                + exp(-pow((d - 1.45) / 0.26, 2.0)) * 0.4;
  float lace = smoothstep(0.45, 0.75, fbm(vWorld.xz * 5.5 + vec2(sin(phase), cos(phase)) * 1.2));
  float bubbles = pow(hash21(floor(vWorld.xz * 34.0)), 6.0) * exp(-max(d, 0.0) * 1.1);
  float foam = (band * (0.45 + 0.75 * breakup) + streaks * lace + bubbles * 1.6) * uFoam * uOn;
  foam = clamp(foam, 0.0, 1.0);
  vec3 foamCol = vec3(0.92, 0.95, 0.96) * (0.85 + 0.15 * breakup);
  col = mix(col, foamCol, foam);
  float alpha = mix(0.88, 1.0, foam);
  alpha *= smoothstep(-0.55, 0.05, d + (breakup - 0.5) * 0.35);
  if (uOn < 0.5) alpha = step(0.0, d) * 0.92;
  gl_FragColor = vec4(applyFog(col), alpha);
}
