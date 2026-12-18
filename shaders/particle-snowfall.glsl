// 雪の粒子(揺れながらゆっくり落ちる)(インスタンス/頂点シェーダー)
// age = fract(t ÷ 4 + 乱数) で 3.1m から 0.4m へ落ちる間に、x と z へ位相のずれた正弦波を重ねる。
// off は揺れなし。粒ごとに揺れの速さと大きさを変えて、層の厚みを作る。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uSway;       // 揺れの大きさの倍率
uniform float uSize;       // 粒の大きさ(m)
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
  float age = fract(uTime / 4.0 + hash11(id * 4.13));
  float x0 = (hash11(id * 1.37) * 2.0 - 1.0) * 2.0;
  float z0 = (hash11(id * 2.91) * 2.0 - 1.0) * 1.4;
  float ph = hash11(id * 7.7) * 6.2831853;
  float amp = 0.18 * uSway * uOn * (0.5 + hash11(id * 9.1));
  center = vec3(
    x0 + amp * sin(age * 12.5663706 + ph),
    3.1 - 2.7 * age,
    z0 + amp * 0.7 * cos(age * 6.2831853 + ph * 1.7));
  // 手前に大きい雪片、奥に小さい雪片。回りながら落ちる
  float big = pow(hash11(id * 5.3), 3.0);
  float turn = age * 6.2831853 * (hash11(id * 6.1) > 0.5 ? 1.0 : -1.0) + ph;
  vec2 corner = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * position.xy * uSize * (0.8 + 2.4 * big);
  col = mix(uColorA, uColorB, hash11(id * 3.3) * 0.35);
  glow = 0.22;
  vColor = col;
  vAlpha = alpha;
  vGlow = glow;
  vNormalW = vec3(0.0, 0.0, 1.0);
  // カメラを向く板(corner は画面上の四隅)
  vec4 view = viewMatrix * modelMatrix * vec4(center, 1.0);
  view.xy += corner;
  vDepth = -view.z;
  vPosW = (modelMatrix * vec4(center, 1.0)).xyz;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uOn;
uniform float uSway;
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
varying float vSeed;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float a = atan(p.y, p.x);
  float soft = exp(-r * r * 3.4);
  // 大きい雪片だけ六本の枝を見せる
  float arm = exp(-abs(sin(a * 3.0)) * r * 14.0) * smoothstep(1.0, 0.45, r);
  float side = exp(-abs(sin(a * 6.0)) * r * 9.0) * exp(-pow((r - 0.55) / 0.13, 2.0));
  float crystal = step(0.6, vSeed);
  float alpha = mix(soft, max(soft * 0.45, max(arm, side * 0.8)), crystal) * smoothstep(1.0, 0.8, r);
  vec3 col = vColor * (0.95 + 0.35 * soft) + vec3(0.05, 0.09, 0.14) * (1.0 - soft);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, clamp(alpha * 1.05, 0.0, 1.0) * vAlpha);
}
