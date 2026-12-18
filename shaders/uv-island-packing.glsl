// UV島の詰め込み配置(パッキング)(GLSL)
// 芯の計算: UV島を回転・配置してテクスチャ領域の空きを減らし、使用率を上げる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「島が詰まって使用率が高く鮮明になる」、on = 0 が「空きが多く解像度が無駄になる」。
// 近似の明記: 詰め込み探索(パッキングの最適化)そのものではなく、配置前後の島の矩形と使用率の違いを示す最小形。配置は事前に決めた例。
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
uniform float uLoop;         // ループ秒数(4)
uniform float uOn;           // 1 = 島が詰まって使用率が高く鮮明になる / 0 = 空きが多く解像度が無駄になる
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
vec4 islandRect(int i, float isPacked) {
  if (isPacked > 0.5) {
    if (i == 0) return vec4(0.02, 0.55, 0.44, 0.43);
    if (i == 1) return vec4(0.48, 0.62, 0.30, 0.36);
    if (i == 2) return vec4(0.80, 0.55, 0.18, 0.43);
    if (i == 3) return vec4(0.02, 0.08, 0.34, 0.44);
    if (i == 4) return vec4(0.38, 0.08, 0.28, 0.50);
    if (i == 5) return vec4(0.68, 0.20, 0.30, 0.32);
    if (i == 6) return vec4(0.68, 0.04, 0.14, 0.14);
    return vec4(0.84, 0.04, 0.14, 0.14);
  }
  if (i == 0) return vec4(0.04, 0.66, 0.22, 0.22);
  if (i == 1) return vec4(0.62, 0.70, 0.16, 0.18);
  if (i == 2) return vec4(0.36, 0.58, 0.10, 0.22);
  if (i == 3) return vec4(0.06, 0.14, 0.18, 0.22);
  if (i == 4) return vec4(0.44, 0.10, 0.15, 0.26);
  if (i == 5) return vec4(0.74, 0.24, 0.16, 0.16);
  if (i == 6) return vec4(0.28, 0.34, 0.08, 0.08);
  return vec4(0.86, 0.52, 0.08, 0.08);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec3 col = vec3(0.10, 0.11, 0.14);
    float usage = 0.0;
    for (int i = 0; i < 8; i++) {
      vec4 packedRect = islandRect(i, 1.0);
      vec4 loose = islandRect(i, 0.0);
      vec4 r = mix(loose, packedRect, on);
      vec2 local = vec2((uv.x - r.x) / r.z, (uv.y - r.y) / r.w);
      float inside = step(0.0, local.x) * step(local.x, 1.0) * step(0.0, local.y) * step(local.y, 1.0);
      float checker = step(0.5, fract(local.x * 6.0 + local.y * 6.0));
      vec3 tint = mix(vec3(0.35, 0.55, 0.80), vec3(0.92, 0.68, 0.38), hash21(vec2(float(i), 9.0)));
      col = mix(col, tint * (0.65 + 0.35 * checker), inside);
      usage += r.z * r.w;
    }
    float border = smoothstep(0.006, 0.002, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
    col = mix(col, vec3(0.95, 0.92, 0.85), border);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
