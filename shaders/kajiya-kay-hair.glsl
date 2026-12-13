// カジヤ・ケイの髪のハイライト
// 接線 T とハーフベクトル H が直交する所で sin(T,H) が 1 になり、帯状の光沢になる。接線をずらして主・副の 2 ローブを作る。
// 比較用に uOn = 0 で法線の丸いハイライト (N·H)^48 になる。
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
uniform vec3 uAccentColor;
uniform float uShininess;
uniform float uShift;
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

  vec3 tang = normalize(vTangentW);
  vec3 tang1 = normalize(tang + N * uShift);
  vec3 tang2 = normalize(tang - N * uShift);
  float th1 = dot(tang1, H);
  float th2 = dot(tang2, H);
  float lobe1 = pow(sqrt(max(1.0 - th1 * th1, 0.0)), uShininess);
  float lobe2 = pow(sqrt(max(1.0 - th2 * th2, 0.0)), uShininess * 0.35);
  float gate = smoothstep(-0.25, 0.35, dot(N, L));
  vec3 hairSpec = (vec3(1.0) * lobe1 + uAccentColor * lobe2 * 0.65) * gate;
  float roundSpec = pow(max(dot(N, H), 0.0), 48.0) * gate;
  vec3 specCol = mix(vec3(roundSpec), hairSpec, uOn) * uSpecStrength;
  float diff = clamp((dot(N, L) + 0.5) / 1.5, 0.0, 1.0);
  col = uBaseColor * (amb * 0.4 + uLightColor * diff) / PI + uLightColor * specCol;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
