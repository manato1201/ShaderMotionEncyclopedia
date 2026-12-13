// グーローシェーディング(頂点ライティング)
// 頂点シェーダーで拡散+鏡面を計算し、色を varying で補間する。面の内側では再計算しない。
// 比較用に uOn = 0 で同じ式を画素ごとに計算する。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vLocal;
varying vec3 vTangentW;
varying float vDepth;

uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uBaseColor;
uniform float uShininess;
uniform float uSpecStrength;
varying vec3 vShade;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vTangentW = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
  vec4 view = viewMatrix * world;
  vDepth = -view.z;

  vec3 nrm = normalize(mat3(modelMatrix) * normal);
  vec3 viewDir = normalize(cameraPosition - world.xyz);
  vec3 halfDir = normalize(normalize(uLightDir) + viewDir);
  float vNdl = max(dot(nrm, normalize(uLightDir)), 0.0);
  float vSpec = pow(max(dot(nrm, halfDir), 0.0), uShininess) * uSpecStrength;
  vShade = uBaseColor * (0.12 + uLightColor * vNdl) / 3.14159265 + uLightColor * vSpec * smoothstep(0.0, 0.08, vNdl);
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform float uShininess;
uniform float uSpecStrength;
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
varying vec3 vShade;

const float PI = 3.14159265;


void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);
  float ndv = max(dot(N, V), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (amb + uLightColor * ndl) / PI;

  float spec = pow(max(dot(N, H), 0.0), uShininess) * uSpecStrength;
  vec3 pixelCol = uBaseColor * (amb * 0.3 + uLightColor * ndl) / PI
    + uLightColor * spec * smoothstep(0.0, 0.08, ndl);
  col = mix(pixelCol, vShade, uOn);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
