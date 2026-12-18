// ステップ関数のマスク
// 地形の高さをステップ関数で段々に切り分け、等高線のような帯と境目の線を描く。
// uOn = 0 では高さの色がなめらかなグラデーションになる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。

//== vertex ==
varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;
void main() {
  vLocal = position.xy;
  vUv = uv;
  vPos = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;  // 秒
uniform float uLoop;  // ループ秒数(6)
uniform float uOn;  // 比較用: 1 = 段々 / 0 = なめらか
uniform float uSteps;  // 段数
uniform float uEdge;  // 境目の線の濃さ
uniform vec3 uLightDir;  // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
vec3 applyFog(vec3 col, float depth) {
  float f = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f);
}

vec3 ramp(float h) {
  // 高さ 0..1 の色: 砂 → 草 → 森 → 岩 → 雪
  vec3 c = mix(vec3(0.88, 0.74, 0.42), vec3(0.30, 0.66, 0.28), smoothstep(0.08, 0.3, h));
  c = mix(c, vec3(0.07, 0.34, 0.20), smoothstep(0.38, 0.58, h));
  c = mix(c, vec3(0.42, 0.36, 0.34), smoothstep(0.62, 0.8, h));
  c = mix(c, vec3(0.97, 0.98, 1.0), smoothstep(0.84, 0.95, h));
  return c;
}
void main() {
  float h = clamp(vPos.y / 1.05, 0.0, 1.0);
  // ステップ化: 高さを段々に切り分ける。uOn = 0 では連続のまま
  float stepped = floor(h * uSteps) / max(uSteps - 1.0, 1.0);
  float hh = mix(h, clamp(stepped, 0.0, 1.0), uOn);
  vec3 col = ramp(hh);
  // 帯の境目の線
  float band = fract(h * uSteps);
  float line = (1.0 - smoothstep(0.0, 0.14, min(band, 1.0 - band))) * uEdge * uOn;
  col = mix(col, vec3(0.08, 0.10, 0.08), clamp(line, 0.0, 1.0) * 0.85);
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, normalize(uLightDir)), 0.0);
  col *= 0.38 + 0.85 * ndl;
  col = applyFog(col, vDepth);
  gl_FragColor = vec4(col, 1.0);
}

