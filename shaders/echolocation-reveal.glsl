// エコロケーション(3D 物体のシェーダー)
// 音源から広がる球面の波面が当たった所だけ光る。明るさは音源からの距離と波面半径の差で決め、
// 過ぎた後は到達からの経過で残光が減衰する。off は通常の陰影。
// 光と霧の uniform は舞台と共通の値を渡す。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
uniform vec3 uSource;   // 音源の位置(ワールド)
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
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 lit = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265;
  if (uOn < 0.5) {
    gl_FragColor = vec4(mix(lit, uFogColor, fog), 1.0);
    return;
  }
  // 波面は 6 秒で 2 回、半径 0→6 へ広がる
  float phase = fract(uTime / 6.0 * 2.0);
  float waveR = phase * 6.0;
  float dist = length(vPosW - uSource);
  float passed = waveR - dist;                    // 到達してからの進み
  float front = exp(-pow(passed / 0.16, 2.0));   // 波面そのもの
  float trail = passed > 0.0 ? exp(-passed * 1.9) : 0.0;   // 残光
  float fres = pow(1.0 - abs(dot(N, V)), 2.0);
  float glow = (front * 2.2 + trail * 0.4) * (0.45 + 0.55 * ndl + 0.7 * fres);
  vec3 col = vec3(0.004, 0.006, 0.012) + lit * 0.03
           + vec3(0.35, 0.75, 1.0) * glow * uAmount;
  gl_FragColor = vec4(mix(col, uFogColor, fog * 0.6), 1.0);
}
