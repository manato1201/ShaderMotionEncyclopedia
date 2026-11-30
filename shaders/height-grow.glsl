// 高さで伸びて現れる(床から生える)
// 高さのしきい値 uCut より上の画素を discard で捨て、uCut を下から上へ動かす。
// 切り口のすぐ下の帯を光らせ、切り口から見える内側(裏面)も同じ色で塗ると、中身の詰まった断面に見える。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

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
uniform float uCut;        // しきい値の高さ(ワールドの y)。これより上は描かない
uniform float uProgress;   // 0..1(比較用の透明度に使う)
uniform float uBand;       // 光る帯の幅(m)
uniform float uGlow;       // 帯の明るさ(1 を超えるとブルームで光る)
uniform float uFade;       // 比較用: 1 = 切らずに透明度で一様に出す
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
    if (vPosW.y > uCut) discard;                          // 切り口より上は捨てる
    edge = 1.0 - smoothstep(0.0, max(uBand, 1e-4), uCut - vPosW.y);   // 切り口に近いほど 1
  }

  vec3 col;
  if (!gl_FrontFacing && uFade < 0.5) {
    // 切り口から見える内側: 光る断面のふた
    col = uEdgeColor * uGlow * 0.35;
  } else {
    vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 H = normalize(uLightDir + V);
    float ndl = max(dot(N, uLightDir), 0.0);
    float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
    vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
    col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
    col += uEdgeColor * edge * edge * uGlow;
  }

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
