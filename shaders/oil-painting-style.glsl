// 油絵風
// 額に入った山の風景画。on で筆跡と色段階が現れる。off は滑らかな風景。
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

vec3 landscape(vec2 uv) {
  vec3 sky = mix(vec3(0.98, 0.80, 0.52), vec3(0.35, 0.55, 0.85), smoothstep(0.45, 1.0, uv.y));
  float sun = smoothstep(0.13, 0.11, length((uv - vec2(0.72, 0.74)) * vec2(1.4, 1.0)));
  sky += vec3(1.0, 0.85, 0.45) * sun * 0.9;
  float ridge1 = 0.62 - 0.20 * fbm(vec2(uv.x * 4.0, 1.3));
  float mtn = smoothstep(ridge1, ridge1 - 0.008, uv.y);
  vec3 col = mix(sky, vec3(0.30, 0.38, 0.58), mtn);
  float ridge2 = 0.44 - 0.13 * fbm(vec2(uv.x * 6.0, 7.9));
  float hill = smoothstep(ridge2, ridge2 - 0.008, uv.y);
  col = mix(col, vec3(0.22, 0.45, 0.30), hill);
  float field = smoothstep(0.30, 0.29, uv.y);
  vec3 fieldCol = mix(vec3(0.85, 0.65, 0.25), vec3(0.45, 0.62, 0.28), smoothstep(0.0, 0.3, uv.y));
  fieldCol *= 0.9 + 0.2 * sin(uv.x * 40.0 + uv.y * 30.0);
  col = mix(col, fieldCol, field);
  // 木の影
  float tree = smoothstep(0.09, 0.07, length((uv - vec2(0.18, 0.36)) * vec2(1.4, 1.0)));
  col = mix(col, vec3(0.12, 0.30, 0.18), tree);
  return col;
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec2 uv = vUv;
  // 筆の流れに沿って参照位置を揺らす
  float brush = fbm(vec2(uv.x * 7.0, uv.y * 42.0));
  vec2 puv = uv + uOn * vec2(brush - 0.5, (fbm(uv * 30.0) - 0.5) * 0.4) * 0.035;
  vec3 col = landscape(puv);
  // 色を段階に丸めて絵の具の面にする
  vec3 quant = floor(col * 6.0 + 0.5) / 6.0;
  col = mix(col, quant, uOn * 0.85);
  // 筆筋とキャンバスの目
  float stroke = fbm(vec2(uv.x * 9.0, uv.y * 55.0));
  col *= 1.0 + uOn * (stroke - 0.5) * 0.38 * uIntensity;
  float weave = sin(uv.x * 900.0) * sin(uv.y * 700.0);
  col *= 1.0 + uOn * weave * 0.045;
  // 絵の具の盛り上がり: 筋の明暗
  col += uOn * vec3(0.06, 0.05, 0.03) * smoothstep(0.62, 0.85, stroke);
  col *= 0.98 + 0.02 * sin(phase * 2.0);
  col = applyFog(col);
  gl_FragColor = vec4(col, 1.0);
}
