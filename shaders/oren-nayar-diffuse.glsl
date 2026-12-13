// オーレン・ネイヤー拡散(粗い面の拡散反射)
// 粗さ sigma から A・B を作り、光と視線の方位の差 cosφ で境目付近を持ち上げる。sigma = 0 でランバートに戻る。
// 比較用に uOn = 0 でランバート拡散になる。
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
uniform float uSigma;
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

  float s2 = uSigma * uSigma;
  float coefA = 1.0 - 0.5 * s2 / (s2 + 0.33);
  float coefB = 0.45 * s2 / (s2 + 0.09);
  float thetaI = acos(clamp(dot(N, L), -1.0, 1.0));
  float thetaR = acos(clamp(dot(N, V), -1.0, 1.0));
  float alpha = max(thetaI, thetaR);
  float beta = min(thetaI, thetaR);
  vec3 projL = L - N * dot(N, L);
  vec3 projV = V - N * dot(N, V);
  float cosPhi = max(dot(projL, projV) / max(length(projL) * length(projV), 0.0001), 0.0);
  float roughTerm = ndl * (coefA + coefB * cosPhi * sin(alpha) * tan(min(beta, 1.45)));
  float term = mix(ndl, clamp(roughTerm, 0.0, 1.4), uOn);
  col = uBaseColor * (amb * uAmbient + uLightColor * term) / PI;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
