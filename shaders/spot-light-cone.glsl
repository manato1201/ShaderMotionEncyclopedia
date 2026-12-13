// スポットライトの円錐
// 光源から目標への軸と画素への向きの cos を比べ、内角の内側は 1、外角の外側は 0、その間は smoothstep で落とす。
// 比較用に uOn = 0 で円錐のない点光源になる。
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
uniform float uInnerDeg;
uniform float uOuterDeg;
uniform float uIntensity;
uniform vec3 uLightPos;
uniform vec3 uSpotTarget;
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

  vec3 toLight = uLightPos - vPosW;
  float dist = length(toLight);
  vec3 lp = toLight / max(dist, 0.001);
  float ndlP = max(dot(N, lp), 0.0);
  float atten = uIntensity / (dist * dist + 0.04);
  vec3 axis = normalize(uSpotTarget - uLightPos);
  float cosTheta = dot(normalize(vPosW - uLightPos), axis);
  float innerDeg = min(uInnerDeg, uOuterDeg - 1.0);
  float cosInner = cos(innerDeg * PI / 180.0);
  float cosOuter = cos(uOuterDeg * PI / 180.0);
  float cone = smoothstep(cosOuter, cosInner, cosTheta);
  float factor = mix(1.0, cone, uOn);
  col = uBaseColor * (amb * 0.15 + uAccentColor * ndlP * atten * factor * 0.5);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
