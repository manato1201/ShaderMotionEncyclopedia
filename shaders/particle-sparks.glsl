// 火花の粒子(跳ねてちらつく)(インスタンス/頂点シェーダー)
// 初速ベクトルと重力の放物線で飛ばし、台の天面 y=0.62 より下へ行ったら折り返して 0.45 倍に弱める(1 回の跳ね返りの近似)。
// 明るさは 24Hz のハッシュでちらつかせる。off は跳ねずに沈み、明るさも一定に落ちる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uGravity;       // 重力の強さ
uniform float uSpeed;       // 初速の倍率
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
  float age = fract(uTime / 1.5 + hash11(id * 4.13));
  float tsec = age * 1.5;
  float ang = hash11(id * 1.37) * 6.2831853;
  float up = 0.55 + 0.75 * hash11(id * 2.91);
  float sp = (1.2 + 1.4 * hash11(id * 7.7)) * uSpeed;
  vec3 vel = normalize(vec3(cos(ang) * (1.0 - up * 0.55), up, sin(ang) * (1.0 - up * 0.55))) * sp;
  vec3 p = vec3(0.0, 1.02, 0.0) + vel * tsec + vec3(0.0, -0.5 * uGravity * tsec * tsec, 0.0);
  float floorY = 0.62;
  if (uOn > 0.5 && p.y < floorY) p.y = floorY + (floorY - p.y) * 0.45;
  center = p;
  float flick = mix(1.0, 0.45 + 0.55 * hash11(id * 13.7 + floor(mod(uTime, uLoop) * 24.0)), uOn);
  // 火花は今の速さの向きへ伸びる線
  vec3 v = vel + vec3(0.0, -uGravity * tsec, 0.0);
  if (uOn > 0.5 && vel.y * tsec - 0.5 * uGravity * tsec * tsec + 1.02 < floorY) v.y = -v.y * 0.45;
  vec3 sdir = normalize(v);
  float halfLen = mix(0.012, 0.012 + length(v) * 0.03 * (1.0 - 0.5 * age), uOn);
  float halfWidth = 0.012 * (1.0 - 0.55 * age);
  col = mix(uColorA, uColorB, age);
  alpha = 1.0 - smoothstep(0.75, 1.0, age) * 0.7;
  glow = 2.4 * (1.0 - age) * flick;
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
uniform float uGravity;
uniform float uSpeed;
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
  float core = exp(-p.x * p.x * 7.0) * smoothstep(1.0, 0.1, abs(p.y));
  float halo = exp(-p.x * p.x * 1.6) * smoothstep(1.0, 0.2, abs(p.y));
  vec3 col = vColor * (halo * (0.5 + vGlow * 0.7)) + vec3(1.0, 0.92, 0.7) * core * (0.3 + vGlow * 0.6);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, vAlpha * clamp(halo, 0.0, 1.0));
}
