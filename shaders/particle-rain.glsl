// 雨の粒子(風で斜めに落ちる筋)(インスタンス/頂点シェーダー)
// 細い箱を落下方向へ向けた筋として描く。on は横ずれ 0.55m ぶん傾き、筋も長くなる。
// off は真下へ落ちる短い筋。age = fract(t ÷ 1.2 + 乱数) で高さ 3.2m から 0.2m へ落ちる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uSlant;       // 寿命の間に横へ流れる量(m)
uniform float uStreak;       // 筋の長さ(m)
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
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

void main() {
  float id = float(gl_InstanceID);
  vec3 center = vec3(0.0);
  vec3 local = position;
  vec3 nrm = normal;
  vec3 col = uColorA;
  float alpha = 1.0;
  float glow = 0.0;
  vLocal = position;
  vSeed = hash11(id * 5.3 + 0.7);
  vUv = uv;
  float age = fract(uTime / 1.2 + hash11(id * 4.13));
  float x0 = (hash11(id * 1.37) * 2.0 - 1.0) * 2.1;
  float z0 = (hash11(id * 2.91) * 2.0 - 1.0) * 1.5;
  float slant = uSlant * uOn;
  vec3 vel = vec3(slant, -3.0, 0.0);
  center = vec3(x0 + slant * (age - 0.5), 3.2 - 3.0 * age, z0);
  float len = mix(0.08, uStreak, uOn);
  vec3 sdir = normalize(vel);
  float near = 0.55 + 0.9 * pow(hash11(id * 9.3), 2.0);
  float halfLen = len * 0.62 * near;
  float halfWidth = 0.0065 * near;
  col = mix(uColorA, uColorB, hash11(id * 7.7) * 0.4);
  alpha = 0.85;
  glow = 0.35;
  vColor = col;
  vAlpha = alpha;
  vGlow = glow;
  vNormalW = vec3(0.0, 0.0, 1.0);
  // 進む向きに伸ばした、カメラを向く帯
  vec4 view = viewMatrix * modelMatrix * vec4(center, 1.0);
  vec3 axis = normalize(mat3(viewMatrix) * sdir);
  vec3 across = normalize(cross(view.xyz, axis));
  view.xyz += axis * position.y * halfLen + across * position.x * halfWidth;
  vDepth = -view.z;
  vPosW = (modelMatrix * vec4(center, 1.0)).xyz;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uOn;
uniform float uSlant;
uniform float uStreak;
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
varying float vSeed;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  // 頭(進む先)が明るく、尾は細く消える
  float head = pow(clamp(p.y * 0.5 + 0.5, 0.0, 1.0), 1.7) * smoothstep(1.0, 0.86, p.y);
  float body = exp(-p.x * p.x * 3.5);
  vec3 col = vColor * (0.75 + 0.55 * vSeed) + vec3(0.25) * head * body;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, head * body * vAlpha * (0.45 + 0.55 * vSeed));
}
