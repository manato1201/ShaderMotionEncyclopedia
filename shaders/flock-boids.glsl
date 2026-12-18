// 群れの鳥(向きをそろえて回る)(インスタンス/頂点シェーダー)
// 群れの中心は半径 1.15m の円を 8 秒で回り、上下にうねる。各鳥は中心まわりの固定したずれを持ち、
// on ではずれを 0.55 倍に絞って進路の接線へ向きをそろえる。off は散らばり、向きも固定される。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

// @harness geometry=sphere radius=0.5 instances=180
//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 8
uniform float uOn; // @default 1  比較用: 1 = 技法あり / 0 = なし
uniform float uSpread; // @default 0.55  群れの広がりの倍率
uniform float uSize; // @default 0.24  鳥の大きさ(m)
uniform vec3 uColorA; // @default 0.9,0.87,0.84
uniform vec3 uColorB; // @default 0.25,0.85,0.78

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
  float w = 6.2831853 / uLoop;
  float a = w * uTime;
  vec3 centerPath = vec3(cos(a) * 1.15, 1.55 + 0.35 * sin(2.0 * a), sin(a) * 1.15);
  vec3 vel = normalize(vec3(-sin(a) * 1.15, 0.7 * cos(2.0 * a), cos(a) * 1.15));
  vec3 off = vec3(hash11(id * 1.37) * 2.0 - 1.0,
                  (hash11(id * 2.91) * 2.0 - 1.0) * 0.55,
                  hash11(id * 7.7) * 2.0 - 1.0);
  float spread = mix(1.5, uSpread, uOn);
  float bob = sin(uTime * 6.2831853 + hash11(id * 9.1) * 6.2831853) * 0.045;
  center = centerPath + off * spread + vec3(0.0, bob, 0.0);
  vec3 heading = mix(vec3(1.0, 0.0, 0.0), vel, uOn);
  // 翼(x が胴から遠い部分)を打つ。周期数は整数なのでループがつながる
  float wing = max(abs(position.x) - 0.08, 0.0);
  float beat = sin(w * uTime * 22.0 + hash11(id * 5.1) * 6.2831853);
  vec3 bird = position + vec3(0.0, 0.0, wing * beat * 0.75);
  local = basisY(heading, bird * uSize);
  nrm = basisY(heading, normal);
  col = mix(uColorA, uColorB, step(0.82, hash11(id * 3.3)));
  glow = 0.15;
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
uniform float uOn; // @default 1
uniform float uSpread; // @default 0.55
uniform float uSize; // @default 0.24
uniform vec3 uColorA; // @default 0.9,0.87,0.84
uniform vec3 uColorB; // @default 0.25,0.85,0.78
uniform vec3 uLightDir; // @default -0.35,0.65,0.45
uniform vec3 uLightColor; // @default 2.6,2.5,2.4
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.005,0.006,0.008
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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
