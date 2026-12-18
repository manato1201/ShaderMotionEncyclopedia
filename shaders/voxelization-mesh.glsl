// Voxel化(ボクセル化)(3D 物体のシェーダー・簡略版)
// 頂点位置を格子の中心へ吸着させ、面の色をセルのハッシュで少しばらす。
// 本来のボクセル化は体積の内側判定で立方体を置く(デモ本体はその方法)。
// ここでは頂点の吸着で、格子に刻まれる感じだけを示す。off は吸着なし。
// 光と霧の uniform は舞台と共通の値を渡す。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
uniform float uCell;   // 格子の間隔
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
//== vertex ==
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;
varying float vCellHash;
void main() {
  vec3 p = position;
  if (uOn > 0.5) {
    float cell = max(uCell, 0.01);
    p = (floor(p / cell) + 0.5) * cell;
  }
  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vCellHash = hash31(floor(world.xyz / max(uCell, 0.01)));
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
//== fragment ==
uniform vec3 uBaseColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;
varying float vCellHash;

void main() {
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 base = uBaseColor * mix(1.0, 0.82 + vCellHash * 0.36, uOn * clamp(uAmount, 0.0, 1.0));
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  gl_FragColor = vec4(mix(col, uFogColor, fog), 1.0);
}
