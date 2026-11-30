// 平面で切るワイプ(斜めの平面の手前だけを見せる)
// ワールドの位置と平面の符号つき距離 dist = dot(P, n) − d を出し、平面の先(dist > 0)の画素を discard で捨てる。
// d を時間で進めると、平面が物の列を順に横切り、手前から形が現れる。切り口のすぐ手前(−幅 < dist ≤ 0)だけを光らせる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uPlaneN;       // 平面の法線(単位ベクトル。この向きへ進むほど「まだ現れていない側」)
uniform float uOffset;      // 平面の位置 d(原点からの距離)
uniform float uEdgeWidth;   // 光る帯の幅(ワールドの長さ)
uniform float uEdgeGlow;    // 帯の明るさ(1 を超えるとブルームで光る)
uniform float uFade;        // 比較用: 1 = 平面を使わず、透明度で一様に出す
uniform float uProgress;    // 比較用の透明度(0..1)
uniform vec3 uBaseColor;
uniform vec3 uEdgeColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  float alpha = 1.0;
  float edge = 0.0;
  if (uFade > 0.5) {
    alpha = uProgress;
    if (alpha < 0.004) discard;
  } else {
    float dist = dot(vPosW, uPlaneN) - uOffset;   // 符号つき距離
    if (dist > 0.0) discard;                       // 平面の先はまだ見せない
    edge = 1.0 - smoothstep(0.0, max(uEdgeWidth, 1e-4), -dist);   // 切り口に近いほど 1
  }

  // 両面を描く。切り口から見える内側(裏面)は暗くする
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.2 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 base = uBaseColor * (gl_FrontFacing ? 1.0 : 0.25);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uEdgeColor * edge * edge * uEdgeGlow;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
