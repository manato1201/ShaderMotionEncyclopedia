// 軌跡のリボン(通った道を帯で残す)(インスタンス/頂点シェーダー)
// 板の u 方向を「何秒前か」に割り当て、頂点ごとに過去の位置 P(t - u×span) を計算する。
// 帯の幅と透明度は古いほど小さくする。off は幅をほぼ 0 にした細い線。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uSpan;       // さかのぼる時間(s)
uniform float uWidth;       // 帯の幅(m)
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec2 vUv;
varying float vAlpha;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash11(float x) { return fract(sin(x * 91.3458) * 47453.5453); }
vec3 basisZ(vec3 dir, vec3 v) { // ローカル z を dir へ向ける
  vec3 f = normalize(dir);
  vec3 up = abs(f.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 r = normalize(cross(up, f));
  vec3 u = cross(f, r);
  return r * v.x + u * v.y + f * v.z;
}
vec3 basisY(vec3 dir, vec3 v) { // ローカル y を dir へ向ける(円錐用)
  vec3 f = normalize(dir);
  vec3 up = abs(f.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 r = normalize(cross(up, f));
  vec3 u = cross(f, r);
  return r * v.x + f * v.y + u * v.z;
}
vec3 rotX(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
}
vec3 rotZ(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
}
vec3 pathPos(float s) {
  float a = 6.2831853 * s / uLoop;
  return vec3(cos(a) * 1.35, 1.45 + 0.55 * sin(2.0 * a + 0.6), sin(a) * 1.35);
}
void main() {
  float id = float(gl_InstanceID);
  vec3 center = vec3(0.0);
  vec3 local = position;
  vec3 nrm = normal;
  vec3 col = uColorA;
  float alpha = 1.0;
  float glow = 0.0;
  vLocal = position;
  vUv = uv;
  float age01 = uv.x;
  float ts = uTime - age01 * uSpan;
  vec3 p = pathPos(ts);
  vec3 tang = normalize(pathPos(ts + 0.03) - pathPos(ts - 0.03));
  vec3 side = normalize(cross(tang, vec3(0.0, 1.0, 0.0)));
  float w = uWidth * (1.0 - age01) * mix(0.04, 1.0, uOn);
  center = p;
  local = side * (uv.y - 0.5) * 2.0 * w;
  nrm = normalize(cross(tang, side));
  col = mix(uColorA, uColorB, age01 * 0.6);
  alpha = pow(1.0 - age01, 1.5) * mix(0.35, 0.9, uOn);
  glow = 0.8 * (1.0 - age01);
  vColor = col;
  vAlpha = alpha;
  vGlow = glow;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 world = modelMatrix * vec4(center + local, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  vPosW = world.xyz;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uOn;
uniform float uSpan;
uniform float uWidth;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec2 vUv;
varying float vAlpha;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec3 N = normalize(vNormalW);
  float ndl = abs(dot(N, uLightDir));
  vec3 amb = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = vColor * (0.38 + amb * 1.1 + uLightColor * ndl * 0.42) + vColor * vGlow;
  float alpha = vAlpha;

  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
