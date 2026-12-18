// ディザ半透明(スクリーンドア)
// 半透明の代わりに、画素ごとにベイヤー行列のしきい値で描く・描かないを決める。
// 深度を書いたまま透かせるので描画順の問題が起きない。off は不透明。
// 光と霧の uniform は舞台と共通の値を渡す。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float bayer4(vec2 p) {
  // 4x4 ベイヤー行列のしきい値(0..1)
  // 行列:  0  8  2 10 / 12  4 14  6 /  3 11  1  9 / 15  7 13  5
  vec2 ip = mod(floor(p), 4.0);
  float idx = ip.x + ip.y * 4.0;
  float v = 5.0;
  if (idx < 0.5) v = 0.0; else if (idx < 1.5) v = 8.0;
  else if (idx < 2.5) v = 2.0; else if (idx < 3.5) v = 10.0;
  else if (idx < 4.5) v = 12.0; else if (idx < 5.5) v = 4.0;
  else if (idx < 6.5) v = 14.0; else if (idx < 7.5) v = 6.0;
  else if (idx < 8.5) v = 3.0; else if (idx < 9.5) v = 11.0;
  else if (idx < 10.5) v = 1.0; else if (idx < 11.5) v = 9.0;
  else if (idx < 12.5) v = 15.0; else if (idx < 13.5) v = 7.0;
  else if (idx < 14.5) v = 13.0;
  return (v + 0.5) / 16.0;
}
//== vertex ==
varying vec2 vUv;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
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
varying vec2 vUv;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;

void main() {
  float opacity = 0.5 - 0.32 * cos(uTime / 8.0 * 6.28318530718);
  if (uOn > 0.5) {
    float threshold = bayer4(gl_FragCoord.xy);
    if (opacity * uAmount < threshold) discard;
  }
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 H = normalize(uLightDir + V);
  float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.3 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  gl_FragColor = vec4(mix(col, uFogColor, fog), 1.0);
}
