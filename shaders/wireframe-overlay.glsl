// ワイヤーフレーム表示(3D 物体のシェーダー)
// 三角形の重心座標(aBary)を読み、最小成分が 0 に近い所を辺として描く。
// fwidth で割るので、距離や拡大によらず線幅が画素単位で一定になる。off は陰影だけ。
// 光と霧の uniform は舞台と共通の値を渡す。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
//== vertex ==
attribute vec3 aBary;
varying vec3 vBary;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;
void main() {
  vBary = aBary;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
//== fragment ==
uniform vec3 uBaseColor;
uniform vec3 uLineColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vBary;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 H = normalize(uLightDir + V);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.35 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  if (uOn > 0.5) {
    vec3 d = fwidth(vBary);
    vec3 a3 = smoothstep(vec3(0.0), d * 1.1, vBary);
    float edge = 1.0 - min(min(a3.x, a3.y), a3.z);
    col = mix(col, uLineColor, edge * clamp(uAmount, 0.0, 1.0));
  }
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  gl_FragColor = vec4(mix(col, uFogColor, fog), 1.0);
}
