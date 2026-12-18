// 渦の粒子(回りながら吸い上がる)(インスタンス/頂点シェーダー)
// age = fract(t ÷ 3 + 乱数) で上がる間に、回転角は 2.2 周ぶん進み、半径は 1.15m から 0.18m へ絞られる。
// off は回転も絞りもなく、真上に上がる柱になる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

// @harness geometry=sphere radius=1 instances=1500
//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 6
uniform float uOn; // @default 1  比較用: 1 = 技法あり / 0 = なし
uniform float uSpin; // @default 1  回転の速さの倍率
uniform float uRadius; // @default 1  半径の倍率
uniform vec3 uColorA; // @default 0.25,0.85,0.78
uniform vec3 uColorB; // @default 0.9,0.87,0.84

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
  float age = fract(uTime / 3.0 + hash11(id * 4.13));
  float ph = hash11(id * 1.37) * 6.2831853;
  float spread = 0.75 + 0.45 * hash11(id * 2.91);
  float ang = ph + age * 13.823008 * uSpin * uOn;
  float rad = mix(1.15, 0.18, age) * spread * uRadius;
  rad = mix(1.15 * spread * uRadius, rad, uOn);
  center = vec3(cos(ang) * rad, 0.35 + 2.3 * age, sin(ang) * rad);
  // 渦の接線の向きへ尾を引く
  vec3 sdir = normalize(vec3(-sin(ang), 0.16, cos(ang)));
  float halfWidth = 0.014 * (1.0 - 0.4 * age) * (0.7 + 0.8 * hash11(id * 7.7));
  float halfLen = halfWidth * mix(1.0, 3.0 + 6.0 * rad, uOn);
  col = mix(uColorA, uColorB, age * 0.7);
  alpha = sin(3.14159265 * clamp(age, 0.03, 0.97)) * 0.55 + 0.45;
  glow = 0.65 * (1.0 - age);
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
uniform float uOn; // @default 1
uniform float uSpin; // @default 1
uniform float uRadius; // @default 1
uniform vec3 uColorA; // @default 0.25,0.85,0.78
uniform vec3 uColorB; // @default 0.9,0.87,0.84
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
  float across = exp(-p.x * p.x * 3.6);
  float tail = pow(clamp(p.y * 0.5 + 0.5, 0.0, 1.0), 1.4) * smoothstep(1.0, 0.7, p.y);
  vec3 col = vColor * (0.6 + vGlow) * across * (0.35 + tail) + vec3(0.7, 0.95, 1.0) * exp(-p.x * p.x * 14.0) * tail * 0.5;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, vAlpha * across * tail * 1.4);
}
