// 粒子が集まって形になる(GLSL)
// 粒ごとのハッシュで遅延と散らばりの向きを決め、目標の位置へ集める。集まる途中の粒ほど縁の色に寄せる。
// Three.js の ShaderMaterial 用。position・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す(粒は発光として描き、霧だけ掛ける)。

//== vertex ==
uniform float uProgress;
uniform float uParam;
uniform float uFade;
uniform float uPointSize;
varying float vLocal;
varying float vDepth;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x);
  float b = mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x);
  float c = mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x);
  float d = mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}

void main() {
  float h = hash13(position * 7.0);
  float delay = h * 0.55;
  float local = clamp((uProgress - delay) / 0.45, 0.0, 1.0);
  float eased = local * local * (3.0 - 2.0 * local);
  vLocal = local;
  vec3 dir = normalize(vec3(hash13(position * 3.1) - 0.5, hash13(position * 5.3) - 0.5, hash13(position * 9.7) - 0.5) + vec3(0.001));
  vec3 scattered = position + dir * uParam * (0.5 + h);
  float ang = (1.0 - eased) * 1.2;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  scattered.xz = rot * scattered.xz;
  vec3 pos = uFade > 0.5 ? position : mix(scattered, position, eased);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_PointSize = clamp(uPointSize * (0.7 + h * 0.6) / max(vDepth, 0.1), 1.5, 26.0);
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uProgress;
uniform float uFade;
uniform float uEdgeGlow;
uniform vec3 uBaseColor;
uniform vec3 uEdgeColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying float vLocal;
varying float vDepth;

void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q) * 2.0;
  if (d > 1.0) discard;
  float alpha = (1.0 - smoothstep(0.55, 1.0, d)) * (uFade > 0.5 ? uProgress : 1.0);
  if (alpha < 0.004) discard;
  vec3 col = mix(uEdgeColor, uBaseColor, vLocal) * uEdgeGlow * (0.55 + 0.45 * (1.0 - d));
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
