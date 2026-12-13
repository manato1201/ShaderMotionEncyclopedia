// モザイクの小片が集まって形になる(GLSL)
// 出現の順番を表す値 field(0..1)を場所ごとに作り、進み具合 uProgress を超えた画素を discard で捨てる。
// 境目のすぐ内側だけを縁の色で光らせると、どこまで現れたかが線として読める。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uProgress;
uniform float uParam;
uniform float uFade;
uniform float uDelay;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;
varying float vLocal;

void main() {
  vObjPos = position;
  vUv = uv;
  vLocal = 1.0;
  vec3 pos = position;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uProgress;
uniform float uParam;
uniform float uEdgeWidth;
uniform float uEdgeGlow;
uniform float uFade;
uniform float uDelay;
uniform float uSide;
uniform vec3 uCenter;
uniform vec3 uBaseColor;
uniform vec3 uEdgeColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;
varying float vLocal;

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
  vec3 rel = vPosW - uCenter;
  float shadeMul = 1.0;
  vec3 baseTint = vec3(1.0);
  float cellSize = 1.5 / max(uParam, 1.0);
  vec3 cell = floor(vObjPos / cellSize);
  float field = hash13(cell * 1.7);
  vec3 f = fract(vObjPos / cellSize);
  float border = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
  shadeMul = 0.72 + 0.28 * smoothstep(0.0, 0.14, border);
  float alpha;
  float edge = 0.0;
  if (uFade > 0.5) {
    alpha = uProgress;
    if (alpha < 0.004) discard;
  } else {
    alpha = 1.0;
    float ew = max(uEdgeWidth, 1e-4);
    float cut = uProgress * (1.0 + 2.0 * ew) - ew;
    if (field > cut) discard;
    edge = smoothstep(cut - ew, cut, field); // 境界に近いほど 1
  }
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.22 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 base = uBaseColor * baseTint * shadeMul * (gl_FrontFacing ? 1.0 : 0.3);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uEdgeColor * edge * edge * uEdgeGlow;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
