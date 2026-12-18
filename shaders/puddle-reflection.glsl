// 水たまりの反射
// 雨上がりのアスファルトにできた水たまりが、ネオンと街灯を縦に伸ばして映す。
// 水たまりの形は fbm のしきい値、映り込みは光源ごとの縦筋(ガウス)+雨の波紋による揺れで作る。
// uOn = 0 では乾いたアスファルトだけになる(比較用)。時間係数は整数周期でループが一致する。
// Three.js の ShaderMaterial 用。position・uv と行列は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uWet;      // 濡れ具合 0..1(水たまりの広さ)
uniform float uRipple;   // 波紋の強さ
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vWorld;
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

// 雨の波紋: 格子ごとに 1 つ、輪が広がって消える。2 周期/ループ
float ripples(vec2 p, float phase) {
  vec2 g = p * 2.6;
  vec2 cell = floor(g);
  vec2 f = fract(g) - 0.5;
  float rnd = hash21(cell);
  vec2 offs = (vec2(hash21(cell + 7.1), hash21(cell + 3.7)) - 0.5) * 0.6;
  float age = fract(rnd + phase / TAU * 2.0);
  float d = length(f - offs);
  float ring = exp(-abs(d - age * 0.42) * 34.0) * (1.0 - age);
  return ring * step(0.35, rnd);
}
// 光源 1 つの映り込み: 奥(z=-3 の壁)から手前へ縦に伸びる筋
float streak(vec2 p, float lx, float phase) {
  float wob = 0.05 * sin(p.y * 13.0 - phase * 3.0 + lx * 4.0)
            + 0.03 * sin(p.y * 29.0 + phase * 5.0);
  float w = 0.10 + 0.10 * clamp((p.y + 3.0) / 5.0, 0.0, 1.0); // 手前ほど太い
  float dx = (p.x - lx + wob) / w;
  float fade = exp(-max(p.y + 3.0, 0.0) * 0.34);
  return exp(-dx * dx) * fade;
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec2 p = vWorld.xz;
  // アスファルト: 暗い灰色+細かい粒+目地の線
  float grain = hash21(floor(p * 42.0));
  vec3 asphalt = vec3(0.030, 0.032, 0.038) * (0.75 + 0.5 * grain);
  asphalt *= 0.92 + 0.08 * fbm(p * 1.4);
  vec2 joint = abs(fract(p / 1.5) - 0.5);
  asphalt *= 0.55 + 0.45 * smoothstep(0.485, 0.5, max(joint.x, joint.y));
  // 水たまりのマスク: fbm のしきい値。uWet で広さが変わる
  float thr = mix(0.70, 0.40, uWet);
  float mask = smoothstep(thr, thr + 0.07, fbm(p * 0.55 + vec2(3.1, 7.7)));
  vec2 edge = smoothstep(0.0, 0.06, vUv) * smoothstep(1.0, 0.94, vUv);
  mask *= edge.x * edge.y * uOn;
  // 水面: 空の映り込み(深い青)+ネオン 3 色の縦筋+街灯
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float fres = pow(1.0 - max(viewDir.y, 0.0), 2.0);
  vec3 water = mix(vec3(0.012, 0.020, 0.034), vec3(0.05, 0.09, 0.14), fres);
  float rip = ripples(p, phase) * uRipple;
  water += vec3(1.0, 0.25, 0.55) * streak(p, -2.2, phase) * 0.85;
  water += vec3(0.15, 0.95, 0.85) * streak(p, 0.4, phase) * 0.80;
  water += vec3(1.0, 0.62, 0.20) * streak(p, 2.3, phase) * 0.75;
  water += vec3(0.9, 0.95, 1.0) * rip * 0.20;
  // 水たまりの縁は少し明るく(濡れた境界)
  float rim = mask * (1.0 - mask) * 4.0;
  vec3 col = mix(asphalt, water, mask) + vec3(0.05, 0.07, 0.09) * rim * 0.35;
  col += uLightColor * 0.012 * max(dot(vec3(0.0, 1.0, 0.0), uLightDir), 0.0);
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
