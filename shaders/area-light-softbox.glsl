// 面光源(ソフトボックス)の近似
// 矩形の最も近い点を代表点とし、立体角(面積×cos/d²)で明るさを決める近似。面が大きいほどハイライトが伸びる。
// 矩形は被写体の手前(z>0)にあって -z 向きに光を出すので、cos は光の進む向き -lp と面の向き -z の内積 = lp.z。
// 比較用に uOn = 0 で矩形の中心の点光源になる。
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
uniform float uWidth;
uniform float uIntensity;
uniform vec3 uRectCenter;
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

  vec2 halfSize = vec2(uWidth * 0.5, 0.55);
  vec3 closest = vec3(
    clamp(vPosW.x, uRectCenter.x - halfSize.x, uRectCenter.x + halfSize.x),
    clamp(vPosW.y, uRectCenter.y - halfSize.y, uRectCenter.y + halfSize.y),
    uRectCenter.z);
  vec3 repPoint = mix(uRectCenter, closest, uOn);
  vec3 toLight = repPoint - vPosW;
  float dist = length(toLight);
  vec3 lp = toLight / max(dist, 0.001);
  float ndlP = max(dot(N, lp), 0.0);
  float area = uWidth * 1.1;
  float solid = area * max(lp.z, 0.0) / (dist * dist + area * 0.25);
  float atten = mix(uIntensity / (dist * dist + 0.04) * 0.55, uIntensity * solid, uOn);
  vec3 halfP = normalize(lp + V);
  float spec = pow(max(dot(N, halfP), 0.0), 18.0) * atten;
  col = uBaseColor * (amb * 1.0 + uAccentColor * ndlP * atten)
    + uAccentColor * spec * smoothstep(0.0, 0.08, ndlP);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
