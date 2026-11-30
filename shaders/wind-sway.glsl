// 風の揺れ(草の束。インスタンス描画の頂点シェーダー)
// 1 枚の細い板を何千本もインスタンス描画し、gl_InstanceID から根元の位置・高さ・向きを決める(行列は使わない)。
// 曲げる量は「根元からの高さの割合」の 2 乗に比例させ、根元は動かさない。
// 揺れの位相は 風の向きに沿った位置 − 時間 で進め、位置のノイズで少しずつずらす(突風が草の上を渡っていく)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う。position(x = 幅、y = 0..1 の高さの割合)・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
uniform float uTime;       // 秒
uniform float uLoop;       // ループの秒数(この間に突風が uGusts 回通る)
uniform float uGusts;      // 1 周の突風の数(整数にするとループがつながる)
uniform float uGrid;       // 一辺のインスタンスの数
uniform float uSpacing;    // 根元の間隔(m)
uniform float uRadius;     // 草むらの半径(m)
uniform float uStrength;   // 曲げの強さ(頂上の横のずれ ÷ 高さ)
uniform float uWave;       // 空間の波数(rad/m)。大きいほど突風の縞が細かい
uniform float uJitter;     // 位置のノイズで位相をずらす量(rad)
uniform float uSwayOn;     // 比較用: 0 = 全部が同じ位相でまっすぐ傾く / 1 = 根元固定で曲がり、位置で遅れる
uniform vec2 uWindDir;     // 風の向き(XZ・正規化)

varying float vY;          // 高さの割合 0..1
varying float vGust;       // いまの突風の強さ 0..1
varying float vShade;      // 株ごとの明るさのむら
varying vec3 vNormalW;
varying vec3 vPosW;

float hash11(float x) {
  return fract(sin(x * 91.3458) * 47453.5453);
}
float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  float id = float(gl_InstanceID);
  vec2 cell = vec2(mod(id, uGrid), floor(id / uGrid));
  vec2 jit = vec2(hash11(id * 1.7 + 0.3), hash11(id * 3.1 + 0.7)) - 0.5;
  vec2 root = (cell - (uGrid - 1.0) * 0.5 + jit * 0.9) * uSpacing;
  float inside = step(length(root), uRadius * (0.9 + 0.1 * hash11(id * 2.3)));
  float hgt = mix(0.32, 0.62, hash11(id * 5.3)) * inside * (1.0 - 0.35 * smoothstep(0.6, 1.0, length(root) / uRadius));
  float yaw = hash11(id * 7.9) * 6.2831853;

  // 板を株ごとの向きに回す(幅の向きだけ。高さは y)
  vec2 side = vec2(cos(yaw), sin(yaw));
  float y = position.y;                         // 0 = 根元 / 1 = 先
  vec3 p = vec3(side.x * position.x, y * hgt, side.y * position.x);

  float omega = 6.2831853 * uGusts / uLoop;
  float gust;
  float lean;
  if (uSwayOn > 0.5) {
    float phase = dot(root, uWindDir) * uWave - omega * uTime + vnoise(root * 2.3) * uJitter;
    gust = 0.5 + 0.5 * sin(phase);
    lean = uStrength * (0.25 + 0.75 * gust) * y * y;   // 高さの割合の 2 乗(根元は動かない)
  } else {
    gust = 0.5 + 0.5 * sin(-omega * uTime);
    lean = uStrength * (0.25 + 0.75 * gust) * y;       // 全部が同じ位相で、まっすぐ傾く
  }
  vec2 d = uWindDir * lean * hgt;
  p.xz += d;
  p.y -= 0.5 * lean * lean * hgt * y;                // 曲がった分だけ少し低くする(長さをおよそ保つ)

  vY = y;
  vGust = gust;
  vShade = hash11(id * 11.1);
  // 板の面の向き: 幅の向きと高さの向きの外積を、曲がりの傾きで少し倒す
  vec3 up = normalize(vec3(uWindDir.x * lean * 2.0, 1.0, uWindDir.y * lean * 2.0));
  vNormalW = normalize(cross(vec3(side.x, 0.0, side.y), up));
  vec4 world = vec4(root.x + p.x, p.y, root.y + p.z, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
uniform vec3 uRootColor;
uniform vec3 uTipColor;
uniform vec3 uGustColor;    // 突風が通る所の差し色
uniform float uSwayOn;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying float vY;
varying float vGust;
varying float vShade;
varying vec3 vNormalW;
varying vec3 vPosW;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  if (dot(N, V) < 0.0) N = -N;                      // 両面を描く
  float ndl = max(dot(N, uLightDir), 0.0) * 0.7 + 0.3;   // 薄い板なので裏からの光も少し通す
  vec3 base = mix(uRootColor, uTipColor, vY) * (0.8 + 0.4 * vShade);
  vec3 ambient = mix(uGroundColor, uSkyColor, 0.5 + 0.5 * vY);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265;
  col += uGustColor * smoothstep(0.6, 1.0, vGust) * vY * vY * 0.35 * uSwayOn;

  float depth = length(cameraPosition - vPosW);
  float fog = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
