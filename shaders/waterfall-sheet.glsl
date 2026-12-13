// 滝のシート(流れる縦の筋の幕)(インスタンス/頂点シェーダー)
// 縦の板を頂点で曲げ、上端は岩へ寄せ、下端は水面へ張り出させる。フラグメントでは列ごとの乱数と
// 下へ流れる位相で縦の筋を作り、左右の端と上下で薄くする。off は筋が止まった幕。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uFlow;       // 流れの速さの倍率
uniform float uStreak;       // 筋のコントラスト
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
  float v = uv.y;
  float bendTop = pow(smoothstep(0.72, 1.0, v), 2.0);
  float bendBot = pow(smoothstep(0.18, 0.0, v), 2.0);
  center = vec3(0.0, 1.55, 0.15);
  local = vec3(position.x * (1.0 + 0.25 * (1.0 - v)), position.y,
               -0.55 * bendTop + 0.25 * bendBot);
  nrm = normalize(vec3(0.0, 0.35 * bendTop - 0.3 * bendBot, 1.0));
  col = uColorA;
  alpha = 0.8;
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
uniform float uFlow;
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
  float colId = floor(vUv.x * 90.0);
  float seed = hash21(vec2(colId, 3.7));
  float flowT = uTime * (5.0 / 6.0) * uFlow * uOn; // 6s で 5 周しループがつながる
  float stripe = 0.5 + 0.5 * sin((vUv.y * 14.0 + flowT * 6.2831853) + seed * 6.2831853);
  stripe = pow(stripe, mix(1.0, 2.2, clamp(uStreak * 0.5, 0.0, 1.0)));
  float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
  float ends = smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
  col = mix(col, uColorB, stripe * 0.65);
  alpha = (0.45 + 0.45 * stripe) * edge * ends + 0.08 * edge;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
