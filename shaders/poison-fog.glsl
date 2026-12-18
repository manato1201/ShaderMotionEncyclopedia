// 毒霧
// 毒の沼から立ちのぼる緑の霧。uMode 0 = 沼の水面(渦巻く毒液と泡)、1 = 霧の層(fbm の半透明な板)。
// uOn = 0 では霧が消え、沼もくすんだ灰緑になる(比較用)。霧の流れは円運動のオフセットでループが一致する。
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
uniform float uDensity;  // 霧の濃さ 0..1
uniform float uMode;     // 0 = 沼 / 1 = 霧の層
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

void main() {
  float phase = uTime / uLoop * TAU;
  vec2 off = vec2(cos(phase), sin(phase)) * 0.45;
  vec3 col;
  float alpha = 1.0;
  if (uMode < 0.5) {
    // 沼: 中心から渦巻く毒液。回転は 1 周/ループ
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    float ang = atan(p.y, p.x) + phase + r * 2.2;
    vec2 swirl = vec2(cos(ang), sin(ang)) * r;
    float n = fbm(swirl * 2.6 + off);
    vec3 dull = mix(vec3(0.05, 0.07, 0.05), vec3(0.10, 0.13, 0.09), n);
    vec3 toxic = mix(vec3(0.02, 0.16, 0.04), vec3(0.25, 0.85, 0.20), smoothstep(0.35, 0.85, n));
    // 泡: 格子ごとに膨らんで弾ける輪(3 周期/ループ)
    vec2 g = vUv * 9.0;
    vec2 cell = floor(g);
    float rnd = hash21(cell);
    float age = fract(rnd + phase / TAU * 3.0);
    float d = length(fract(g) - 0.5);
    float bubble = exp(-abs(d - age * 0.34) * 26.0) * (1.0 - age) * step(0.45, rnd);
    toxic += vec3(0.55, 1.0, 0.45) * bubble * 0.7;
    toxic += vec3(0.15, 0.55, 0.10) * exp(-r * 2.4) * (0.7 + 0.3 * sin(phase * 2.0));
    col = mix(dull, toxic, uOn);
    col *= smoothstep(1.0, 0.92, r) * 0.85 + 0.15;
  } else {
    // 霧の層: fbm の濃淡を緑に染める。縁は落として板の形を隠す
    float n = fbm(vUv * vec2(3.4, 3.4) + off + vec2(6.2, 2.9));
    float body = smoothstep(0.38, 0.80, n);
    vec2 e = smoothstep(0.0, 0.22, vUv) * smoothstep(1.0, 0.78, vUv);
    float breathe = 0.75 + 0.25 * sin(phase * 2.0 + vWorld.y * 3.0);
    alpha = uOn * uDensity * body * e.x * e.y * breathe * 0.42;
    col = mix(vec3(0.05, 0.22, 0.07), vec3(0.35, 0.90, 0.30), n);
  }
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
