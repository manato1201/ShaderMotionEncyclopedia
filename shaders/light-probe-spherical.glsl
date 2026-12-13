// 球面調和のライトプローブ(SH L2)
// 法線の向きを 9 個の基底関数で評価し、係数(RGB)との積和で環境の明るさと色を復元する。
// 比較用に uOn = 0 で平行光の拡散だけになる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vLocal;
varying vec3 vTangentW;
varying float vDepth;


void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vTangentW = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
  vec4 view = viewMatrix * world;
  vDepth = -view.z;

  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform float uExposure;
uniform float uBand2;
uniform float uProbeAngle;
uniform float uOn; // 比較用: 1 = 技法あり / 0 = なし
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vLocal;
varying vec3 vTangentW;
varying float vDepth;


const float PI = 3.14159265;

vec3 evalSH(vec3 n, float band2) {
  vec3 c0 = vec3(0.32, 0.34, 0.38);
  vec3 c1 = vec3(0.30, 0.16, 0.02);
  vec3 c2 = vec3(0.05, 0.12, 0.22);
  vec3 c3 = vec3(0.02, 0.10, 0.16);
  vec3 c4 = vec3(0.05, 0.03, 0.0);
  vec3 c5 = vec3(0.0, 0.04, 0.05);
  vec3 c6 = vec3(-0.06, -0.04, -0.02);
  vec3 c7 = vec3(0.03, 0.02, 0.0);
  vec3 c8 = vec3(0.08, 0.04, -0.03);
  vec3 e = c0 + c1 * n.x + c2 * n.y + c3 * n.z;
  e += band2 * (c4 * n.x * n.y + c5 * n.y * n.z + c6 * (3.0 * n.z * n.z - 1.0)
    + c7 * n.x * n.z + c8 * (n.x * n.x - n.y * n.y));
  return max(e, vec3(0.0));
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);
  float ndv = max(dot(N, V), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (amb + uLightColor * ndl) / PI;

  float ca = cos(uProbeAngle);
  float sa = sin(uProbeAngle);
  vec3 probeN = vec3(ca * N.x + sa * N.z, N.y, -sa * N.x + ca * N.z);
  vec3 envCol = evalSH(probeN, uBand2) * uExposure;
  vec3 probeCol = uBaseColor * envCol * 1.7;
  vec3 dirCol = uBaseColor * (amb * 0.3 + uLightColor * ndl) / PI;
  col = mix(dirCol, probeCol, uOn);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
