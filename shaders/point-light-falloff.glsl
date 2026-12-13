// 点光源の距離減衰(逆二乗)
// 光源位置 uLightPos からの距離 d で、明るさを intensity / (d*d + 0.04) に減衰させる。
// 比較用に uOn = 0 で距離によらない平行光になる。環境光には下駄 0.38 を足し、スライダーを 0 にしても真っ黒にはならない。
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
uniform float uIntensity;
uniform float uAmbient;
uniform vec3 uLightPos;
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
  vec3 pointCol = uBaseColor * (amb * (uAmbient + 0.38) + uAccentColor * ndlP * atten * 0.55);
  vec3 dirCol = uBaseColor * (amb * (uAmbient + 0.38) + uLightColor * ndl) / PI;
  col = mix(dirCol, pointCol, uOn);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
