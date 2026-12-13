// 泡の粒子(揺れながら浮かび上がる)(インスタンス/頂点シェーダー)
// age = fract(t ÷ 4 + 乱数) で 0.35m から 2.65m へ浮上し、揺れの振幅と半径が年齢とともに育つ。
// フラグメントでは視線と法線のなす角から縁だけを明るくする(on)。off は不透明な球。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uWobble;       // 揺れの大きさの倍率
uniform float uSize;       // 泡の大きさの倍率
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
  float age = fract(uTime / 4.0 + hash11(id * 4.13));
  float x0 = (hash11(id * 1.37) * 2.0 - 1.0) * 0.85;
  float z0 = (hash11(id * 2.91) * 2.0 - 1.0) * 0.55;
  float ph = hash11(id * 7.7) * 6.2831853;
  float amp = 0.05 * uWobble * (0.3 + age);
  center = vec3(
    x0 + amp * sin(age * 18.849556 + ph),
    0.35 + 2.3 * age,
    z0 + amp * cos(age * 12.5663706 + ph * 1.3));
  float r = (0.035 + 0.075 * hash11(id * 9.1)) * uSize * (0.7 + 0.5 * age);
  local = position * r;
  col = mix(uColorA, uColorB, 0.35 + 0.4 * hash11(id * 3.3));
  alpha = mix(0.95, 0.35, uOn);
  glow = 0.25;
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
uniform float uWobble;
uniform float uSize;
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
  float ndv = abs(dot(N, normalize(cameraPosition - vPosW)));
  float rim = pow(1.0 - ndv, 2.0);
  col += vColor * rim * 1.6 * uOn;
  alpha = mix(alpha, 0.10 + 0.75 * rim, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
