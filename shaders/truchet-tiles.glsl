// トルシェのタイル(4 分円のつながる模様)
// 格子のセルごとに、向かい合う 2 つの角を中心にした 4 分円を 2 本描く。セルごとの乱数(固定シード)で左右を反転すると、
// どの向きでも辺の中点で線が隣のセルとつながるので、全体が切れ目のない迷路になる。
// 線の上を流れる光は、弧に沿った位置 s をセルの市松(i + j の偶奇)で向きをそろえて作る。
// 面の向き(物体の法線のいちばん大きい軸)で 2 次元の座標を選ぶので、床の円板にも箱の 6 面にも同じ素材を当てられる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vObjNormal;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;
  vObjNormal = normal;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTruchetOn;   // 比較用: 0 = 格子の線 / 1 = トルシェの 4 分円
uniform float uCell;        // セルの大きさ(物体の座標)
uniform float uWidth;       // 線の太さ(セルに対する割合)
uniform float uSeed;        // 向きを決める乱数の種
uniform float uFlow;        // 流れの位相(0..1 で 1 周。時間で動かす)
uniform float uDashes;      // 1 本の弧の上の光の数(整数でつながる)
uniform vec3 uFloorColor;
uniform vec3 uLineColor;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vObjPos;
varying vec3 vObjNormal;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  // 面の向きで 2 次元の座標を選ぶ
  vec3 an = abs(vObjNormal);
  vec2 uv = an.y > max(an.x, an.z) ? vObjPos.xz : (an.x > an.z ? vObjPos.zy : vObjPos.xy);
  vec2 p = uv / uCell;
  vec2 cell = floor(p);
  vec2 f = fract(p);

  float d;
  float s = 0.0;
  if (uTruchetOn > 0.5) {
    bool flip = hash21(cell + uSeed * 17.0) > 0.5;
    if (flip) f.x = 1.0 - f.x;                    // 左右を反転(もう 1 つの向き)
    vec2 a = f;                                   // 角 (0,0) の弧
    vec2 b = 1.0 - f;                             // 角 (1,1) の弧
    float da = abs(length(a) - 0.5);
    float db = abs(length(b) - 0.5);
    // 弧に沿った位置 0..1(上下の辺で 0、左右の辺で 1)
    vec2 c = da < db ? a : b;
    d = min(da, db);
    s = atan(c.y, c.x) / 1.5707963;
    // 市松で向きをそろえる: 隣のセルへ渡るたびに 0 → 1 と 1 → 0 が入れ替わるので、片方を逆にする
    float parity = mod(cell.x + cell.y, 2.0);
    s = parity > 0.5 ? 1.0 - s : s;
  } else {
    d = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));   // セルの縁までの距離
  }
  float aa = fwidth(d) * 1.2;
  float line = 1.0 - smoothstep(uWidth * 0.5 - aa, uWidth * 0.5 + aa, d);
  float dash = 0.0;
  if (uTruchetOn > 0.5) {
    float x = fract(s * uDashes - uFlow * uDashes);
    dash = smoothstep(0.0, 0.05, x) * (1.0 - smoothstep(0.16, 0.22, x)) * line;   // 弧の約 2 割だけ光らせる
  }

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.2 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 albedo = mix(uFloorColor, uLineColor, line);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uGlowColor * uGlow, dash);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
