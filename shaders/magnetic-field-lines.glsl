// 磁力線(双極子の場の線)(インスタンス/頂点シェーダー)
// 線 24 本を各 48 区間の短い線分で描く。位置は双極子の磁力線 r = L sin²θ の閉じた式で、
// 向きは θ の中心差分から取る。明るさの波が北極から南極へ流れる。off は中心からの放射状の直線。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uSpread;       // 線の広がりの倍率
uniform float uSegLen;       // 区間の長さ(m)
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
vec3 dipolePos(float theta, float phi, float L) {
  float s = sin(theta);
  float r = L * s * s;
  float radial = r * s;
  return vec3(cos(phi) * radial, r * cos(theta) * 1.6, sin(phi) * radial);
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
  float line = floor(id / 48.0);
  float seg = mod(id, 48.0);
  float u = seg / 47.0;
  float theta = mix(0.18, 3.14159265 - 0.18, u);
  float phi = floor(line / 6.0) * 1.5707963 + 0.4;
  float L = (0.55 + 0.16 * mod(line, 6.0)) * uSpread;
  vec3 c0 = vec3(0.0, 1.45, 0.0);
  vec3 pOn = c0 + dipolePos(theta, phi, L);
  vec3 tang = dipolePos(theta + 0.02, phi, L) - dipolePos(theta - 0.02, phi, L);
  vec3 dirOff = normalize(vec3(cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta)));
  vec3 pOff = c0 + dirOff * (0.25 + 1.15 * u) * uSpread;
  center = mix(pOff, pOn, uOn);
  vec3 dir = mix(dirOff, normalize(tang), uOn);
  local = basisZ(dir, position * vec3(0.011, 0.011, uSegLen));
  nrm = basisZ(dir, normal);
  col = mix(uColorB, uColorA, abs(cos(theta)));
  float dash = 0.5 + 0.5 * sin(6.2831853 * (u * 3.0 - uTime / 4.0));
  glow = mix(0.35, 0.25 + 0.9 * dash, uOn);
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
uniform float uSpread;
uniform float uSegLen;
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
