// フラットシェーディング(面法線)
// ワールド位置の微分 dFdx・dFdy の外積から面の法線を求め、面ごとに均一な明るさで塗る。
// 比較用に uOn = 0 で滑らかな頂点法線を使う。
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
uniform float uSpecStrength;
uniform float uAmbient;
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

  vec3 faceN = normalize(cross(dFdx(vPosW), dFdy(vPosW)));
  if (dot(faceN, V) < 0.0) faceN = -faceN;
  vec3 nUse = normalize(mix(N, faceN, uOn));
  float ndlF = max(dot(nUse, L), 0.0);
  vec3 halfF = normalize(L + V);
  float spec = pow(max(dot(nUse, halfF), 0.0), 48.0) * uSpecStrength;
  col = uBaseColor * (amb * uAmbient + uLightColor * ndlF) / PI
    + uLightColor * spec * smoothstep(0.0, 0.08, ndlF);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
