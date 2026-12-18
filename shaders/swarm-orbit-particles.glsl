// 周回する粒の群れ(殻状の軌道)(インスタンス/頂点シェーダー)
// 粒ごとに軌道半径・初期角・傾きを決め、角速度は半径が小さいほど大きくする。
// 楕円を傾けて重ねることで殻状の回転になる。off は回転が止まった分布。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

// @harness geometry=sphere radius=1 instances=900
//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 12
uniform float uOn; // @default 1  比較用: 1 = 技法あり / 0 = なし
uniform float uSpin; // @default 1  回転の速さの倍率
uniform float uSize; // @default 0.02  粒の大きさ(m)
uniform vec3 uColorA; // @default 0.6,0.55,1.0
uniform vec3 uColorB; // @default 0.25,0.85,0.78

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
  float rad = 0.45 + 0.75 * hash11(id * 1.37);
  float ph = hash11(id * 2.91) * 6.2831853;
  float tilt = (hash11(id * 7.7) * 2.0 - 1.0) * 0.6;
  float dirSign = hash11(id * 9.1) < 0.18 ? -1.0 : 1.0;
  float cyc = rad < 0.646 ? 2.0 : 1.0; // 12s で内側 2 周・外側 1 周(ループの頭と尻を一致させる量子化)
  float ang = ph + dirSign * (uTime / uLoop) * 6.2831853 * cyc * uSpin * uOn;
  vec3 p = vec3(cos(ang) * rad, sin(ang) * rad * 0.55, sin(ang) * rad * 0.8);
  center = vec3(0.0, 1.5, 0.0) + rotX(p, tilt);
  vec2 corner = position.xy * uSize * (1.3 + 3.2 * pow(hash11(id * 3.3), 3.0));
  col = mix(uColorA, uColorB, clamp((rad - 0.45) / 0.75, 0.0, 1.0));
  glow = 0.7 * (1.2 - rad) + 0.2;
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
uniform float uOn; // @default 1
uniform float uSpin; // @default 1
uniform float uSize; // @default 0.02
uniform vec3 uColorA; // @default 0.6,0.55,1.0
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
varying float vSeed;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 16.0);
  float halo = exp(-r2 * 3.2) * (1.0 - r2);
  vec3 col = vColor * (halo * (0.55 + vGlow * 0.6)) + mix(vColor, vec3(1.0), 0.7) * core * (0.6 + vGlow * 0.5);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, vAlpha * clamp(halo + core, 0.0, 1.0));
}
