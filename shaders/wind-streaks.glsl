// 風の筋(障害物を避けて流れる)(インスタンス/頂点シェーダー)
// 左から右へ進む筋を、球の中心からの距離に応じて y-z 平面で放射状に押し出す。
// 押し出しは x のガウス型で球の近くだけ効く。off は押し出しなしで球を突き抜ける。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uDeflect;       // 押しのけの強さの倍率
uniform float uSegLen;       // 筋の長さ(m)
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
  float len = uSegLen * (1.2 + 3.4 * pow(hash11(id * 6.3), 2.0));
  float head = -2.6 + fract(hash11(id * 3.17) + uTime / uLoop) * 5.2;
  float x = head - len * (1.0 - uv.y); // 帯の各点を、流れの上の別々の x に置く
  float ang = hash11(id * 1.37) * 6.2831853;
  float rad = sqrt(hash11(id * 2.91)) * 1.05;
  vec2 off = vec2(cos(ang), sin(ang)) * rad;
  float push = exp(-pow(x / 0.9, 2.0)) * max(0.75 - rad, 0.0) * 1.2 * uDeflect * uOn;
  vec2 pushed = off + normalize(off + vec2(0.0001)) * push;
  float dpdx = push * (-2.0 * x / 0.81);
  vec3 dir = normalize(vec3(1.0, normalize(off + vec2(0.0001)).x * dpdx,
                            normalize(off + vec2(0.0001)).y * dpdx));
  center = vec3(x, 1.45 + pushed.x + 0.035 * sin(x * 3.1 + ang * 3.0), pushed.y);
  vec3 sdir = dir;
  float halfWidth = 0.0055 + 0.011 * pow(hash11(id * 4.9), 3.0);
  alpha = smoothstep(-2.6, -1.8, x) * smoothstep(2.6, 1.8, x);
  col = mix(uColorA, uColorB, clamp(push, 0.0, 1.0) * 0.7);
  glow = 0.4 + push * 0.8;
  vColor = col;
  vAlpha = alpha;
  vGlow = glow;
  vNormalW = vec3(0.0, 0.0, 1.0);
  // 流れの線に沿って曲がる帯(幅の向きはカメラに合わせる)
  vec4 view = viewMatrix * modelMatrix * vec4(center, 1.0);
  vec3 axis = normalize(mat3(viewMatrix) * sdir);
  vec3 across = normalize(cross(view.xyz, axis));
  view.xyz += across * position.x * halfWidth;
  vDepth = -view.z;
  vPosW = (modelMatrix * vec4(center, 1.0)).xyz;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uOn;
uniform float uDeflect;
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
varying float vSeed;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  float across = 1.0 - abs(vUv.x * 2.0 - 1.0);
  float along = pow(max(vUv.y, 0.0), 1.6) * smoothstep(1.0, 0.9, vUv.y);
  vec3 col = vColor * (0.7 + vGlow) + vec3(1.0) * pow(max(across, 0.0), 4.0) * along * 0.45;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, vAlpha * along * smoothstep(0.0, 0.8, across) * (0.35 + 0.65 * vSeed));
}
