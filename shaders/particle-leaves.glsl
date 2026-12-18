// 落ち葉の粒子(ひらひらと舞い落ちる)(インスタンス/頂点シェーダー)
// 薄い板を age = fract(t ÷ 4 + 乱数) で落としながら、x 軸と z 軸で回す。横揺れの位相を回転とそろえると
// 面が横を向いたときに横へ滑る舞いになる。off は水平のまま真下へ落ちる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uFlutter;       // 回転の速さの倍率
uniform float uSway;       // 横揺れの大きさの倍率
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
  float x0 = (hash11(id * 1.37) * 2.0 - 1.0) * 1.5;
  float z0 = (hash11(id * 2.91) * 2.0 - 1.0) * 1.0;
  float ph = hash11(id * 7.7) * 6.2831853;
  float sway = 0.35 * uSway * uOn;
  center = vec3(
    x0 + sway * sin(age * 12.5663706 + ph),
    2.9 - 2.4 * age,
    z0 + sway * 0.6 * cos(age * 6.2831853 + ph));
  float ax = (age * 12.5663706 + ph) * uFlutter * uOn;
  float az = (age * 6.2831853 + ph * 1.7) * uFlutter * uOn;
  float leafSize = 0.07 + 0.045 * hash11(id * 6.7);
  vec3 p = position * leafSize;
  p.y += leafSize * (0.35 * position.x * position.x + 0.25 * abs(position.z)); // 反り
  local = rotZ(rotX(p, ax), az);
  nrm = rotZ(rotX(vec3(0.0, 1.0, 0.0), ax), az);
  col = mix(uColorA, uColorB, hash11(id * 9.1));
  glow = 0.18;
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
uniform float uFlutter;
uniform float uSway;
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
  // 葉の輪郭(先はとがり、縁に細かい切れ込み)
  float w = pow(max(1.0 - p.x * p.x, 0.0), 0.75) * (1.0 - 0.18 * p.x) * (0.9 + 0.08 * abs(sin(p.x * 17.0)));
  if (abs(p.y) > w * 0.9) discard;
  float midrib = exp(-abs(p.y) * 26.0);
  float vein = exp(-abs(fract((p.x - abs(p.y) * 0.9) * 3.2) - 0.5) * 22.0) * (1.0 - midrib);
  vec3 base = mix(vColor, vec3(0.45, 0.06, 0.01), smoothstep(0.55, 1.0, vSeed));
  base = mix(base, vec3(0.62, 0.40, 0.02), smoothstep(0.45, 0.0, vSeed) * 0.7);
  base *= 0.82 + 0.3 * (abs(p.y) / max(w, 0.01));
  base += (midrib * 0.16 + vein * 0.07) * vec3(0.8, 0.55, 0.2);
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 amb = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float through = max(dot(-N, uLightDir), 0.0); // 逆光で透ける
  vec3 col = base * (0.45 + amb * 1.1 + uLightColor * (max(dot(N, uLightDir), 0.0) * 0.55 + through * 0.4));
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, vAlpha);
}
