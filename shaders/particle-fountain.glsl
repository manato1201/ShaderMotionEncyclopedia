// 噴水の粒子(放物線で飛んで落ちる)(インスタンス/頂点シェーダー)
// 粒ごとに噴き上がる高さ H と着水半径 R を番号から決め、age = fract(t ÷ 1.5 + 乱数) で
// y = 4H age(1-age) の放物線、半径 = R age の等速な横移動を組み合わせる。off は真上へ上がって消える。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uHeight;       // 噴き上がる高さの倍率
uniform float uSpread;       // 着水半径の倍率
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
  float ang = hash11(id * 1.37) * 6.2831853;
  float hgt = (1.1 + 0.5 * hash11(id * 2.91)) * uHeight;
  float rad = (0.55 + 0.65 * hash11(id * 7.71)) * uSpread;
  float r = rad * age * uOn + 0.03 * (1.0 - uOn);
  float y = mix(age * hgt, 4.0 * hgt * age * (1.0 - age), uOn);
  center = vec3(cos(ang) * r, 0.72 + y, sin(ang) * r);
  float size = 0.02 * (0.7 + 0.6 * hash11(id * 9.1)) * sin(3.14159265 * clamp(age, 0.02, 0.98));
  // 水滴は進む向きに伸びる。頂点では丸くなる
  vec3 v = vec3(cos(ang) * rad * uOn, mix(hgt, 4.0 * hgt * (1.0 - 2.0 * age), uOn), sin(ang) * rad * uOn);
  vec3 sdir = normalize(v + vec3(0.0, 0.0001, 0.0));
  float drop = size * (0.55 + 0.8 * pow(hash11(id * 5.9), 2.0));
  float halfWidth = drop;
  float halfLen = drop * (1.0 + 0.55 * length(v));
  col = mix(uColorB, uColorA, age);
  glow = 0.5 * (1.0 - age);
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
uniform float uHeight;
uniform float uSpread;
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
  float edge = smoothstep(1.0, 0.72, r);
  float rim = smoothstep(0.25, 0.92, r);
  float glint = exp(-dot(p - vec2(-0.3, 0.4), p - vec2(-0.3, 0.4)) * 14.0);
  vec3 col = vColor * (0.55 + 0.9 * rim) + vec3(1.0) * glint * 1.2;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, edge * clamp(0.42 + 0.5 * rim + glint, 0.0, 1.0) * vAlpha);
}
