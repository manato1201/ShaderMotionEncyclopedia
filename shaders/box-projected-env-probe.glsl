// 室内に合う環境反射(GLSL)
// 芯の計算: 反射方向を部屋の箱(AABB)まで伸ばして交点を求め、その位置で環境色を引くボックス投影。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「映り込みの位置が部屋の壁に合う」、on = 0 が「方向だけの無限遠環境で壁の位置が合わない」。
// 近似の明記: 環境マップのテクスチャ引きではなく、箱の交点の面ごとに壁色を返す最小形。反射方向の再計算(箱投影の芯)はそのまま実装する。
// ph はループ内の位置(0..1)。時間の係数は整数周期か往復(tri)なので、ループの頭と尻で絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(5)
uniform float uOn;           // 1 = 映り込みの位置が部屋の壁に合う / 0 = 方向だけの無限遠環境で壁の位置が合わない
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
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
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 clamp3(vec3 c) {
  return vec3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
vec3 roomColor(vec3 hit, vec3 boxMin, vec3 boxMax) {
  vec3 c = vec3(0.72, 0.66, 0.53);
  if (hit.x < boxMin.x + 0.01) c = vec3(0.25, 0.44, 0.42);
  if (hit.x > boxMax.x - 0.01) c = vec3(0.79, 0.64, 0.29);
  if (hit.z > boxMax.z - 0.01) c = vec3(0.48, 0.29, 0.26);
  if (hit.y < boxMin.y + 0.01) c = vec3(0.43, 0.34, 0.21);
  if (hit.y > boxMax.y - 0.01) c = vec3(0.91, 0.89, 0.82);
  float win = step(abs(hit.y - 0.1), 1.1) * step(abs(hit.z + 0.6), 0.95) * step(hit.x, boxMin.x + 0.01);
  c = mix(c, vec3(1.0, 0.95, 0.85), win);
  return c;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec2 sp = p / 0.42;
    float r2 = dot(sp, sp);
    vec3 col = mix(vec3(0.16, 0.14, 0.12), vec3(0.30, 0.27, 0.22), uv.y);
    if (r2 < 1.0) {
      vec3 n = vec3(sp.x, sp.y, sqrt(1.0 - r2));
      vec3 viewDir = vec3(0.0, 0.0, -1.0);
      vec3 refl = viewDir - 2.0 * dot(viewDir, n) * n;
      vec3 probePos = vec3(mix(-1.35, 1.35, tri), 0.0, 0.0);
      vec3 boxMin = vec3(-4.5, -1.9, -3.2);
      vec3 boxMax = vec3(4.5, 1.9, 4.6);
      vec3 inv = vec3(1.0 / refl.x, 1.0 / refl.y, 1.0 / refl.z);
      vec3 t0 = (boxMin - probePos) * inv;
      vec3 t1 = (boxMax - probePos) * inv;
      vec3 tFar3 = vec3(max(t0.x, t1.x), max(t0.y, t1.y), max(t0.z, t1.z));
      float tFar = min(tFar3.x, min(tFar3.y, tFar3.z));
      vec3 hit = probePos + refl * tFar;
      vec3 roomCol = roomColor(hit, boxMin, boxMax);
      vec3 farCol = mix(vec3(0.25, 0.22, 0.20), vec3(0.75, 0.72, 0.66), clamp(refl.y * 0.5 + 0.5, 0.0, 1.0));
      farCol += vec3(0.9, 0.85, 0.7) * pow(clamp(dot(refl, normalize(vec3(-0.6, 0.35, 0.7))), 0.0, 1.0), 24.0);
      col = mix(farCol, roomCol, on) * (0.35 + 0.65 * n.z);
    }
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
