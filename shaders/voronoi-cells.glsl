// ボロノイ(細胞の模様)
// 空間を 1 辺 1 の格子に分け、各マスに 1 つずつ特徴点を置く。ある位置から近い順に 2 つの特徴点までの距離 F1・F2 を、
// 周りの 3×3×3 マスだけを調べて求める(組み込みの関数に頼らない自作の格子探索)。F2 − F1 が小さい所 = 2 つの細胞の境目。
// 特徴点はマスの中で小さな円を描いて回るので(位相 uPhase)、細胞がうごめく。位相はループで 1 周する。
// Three.js の ShaderMaterial 用。模様は物体の座標で取る(物が回っても模様は滑らない)。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uScale;      // 1 単位あたりのマスの数
uniform float uEdgeWidth;  // 境目の幅(F2 − F1 の値の幅)
uniform float uJitter;     // 特徴点の散らばり(0 = マスの中心にそろう)
uniform float uPhase;      // 特徴点が回る位相(ラジアン)
uniform float uCells;      // 比較用: 0 = 値ノイズ / 1 = ボロノイ
uniform vec3 uCellA;
uniform vec3 uCellB;
uniform vec3 uEdgeColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

vec3 hash33(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453123);
}

// マス n の特徴点(マスの中の位置 0..1)。乱数の向きに小さな円を描いて回る
vec3 feature(vec3 n) {
  vec3 h = hash33(n);
  return 0.5 + 0.5 * uJitter * sin(uPhase + 6.28318530718 * h);
}

// F1・F2(近い順に 2 つの距離)と、いちばん近い特徴点のマス
vec2 voronoi(vec3 x, out vec3 nearest) {
  vec3 n = floor(x);
  vec3 f = fract(x);
  float f1 = 8.0;
  float f2 = 8.0;
  nearest = n;
  for (int k = -1; k <= 1; k++)
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec3 g = vec3(float(i), float(j), float(k));
    vec3 r = g + feature(n + g) - f;
    float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; nearest = n + g; }
    else if (d < f2) { f2 = d; }
  }
  return sqrt(vec2(f1, f2));
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash33(i).x, hash33(i + vec3(1, 0, 0)).x, u.x);
  float b = mix(hash33(i + vec3(0, 1, 0)).x, hash33(i + vec3(1, 1, 0)).x, u.x);
  float c = mix(hash33(i + vec3(0, 0, 1)).x, hash33(i + vec3(1, 0, 1)).x, u.x);
  float d = mix(hash33(i + vec3(0, 1, 1)).x, hash33(i + vec3(1, 1, 1)).x, u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}

void main() {
  vec3 p = vObjPos * uScale;
  vec3 albedo;
  float edge = 0.0;
  if (uCells > 0.5) {
    vec3 cell;
    vec2 F = voronoi(p, cell);
    float tone = hash33(cell + 7.0).x;                       // 細胞ごとの色の濃淡
    albedo = mix(uCellA, uCellB, tone) * (0.75 + 0.25 * smoothstep(0.0, 0.6, F.x));
    edge = 1.0 - smoothstep(0.0, max(uEdgeWidth, 1e-4), F.y - F.x);   // 境目ほど 1
  } else {
    // 比較用: 値ノイズ(格子の隅の乱数をなめらかに補間しただけ。細胞の形がない)
    float n = vnoise(p + vec3(0.0, 0.0, 0.5 * sin(uPhase)));   // 位相で前後に漂う(ループで元に戻る)
    albedo = mix(uCellA, uCellB, n);
  }

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.15 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uEdgeColor * 2.2, edge);                    // 境目は光る線にする

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
