// 影のバイアスとアクネ
// 影マップのテクセル内で最も光に近い深度と比べる状況を再現する。バイアスなしでは自分の面を影と誤判定して縞になる。
// 比較用に uOn = 0 でバイアスを 0 にする。uOn = 1 では右半分(x>0)だけバイアスが入り、左半分に縞が残る。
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
uniform float uBias;
uniform float uTexel;
uniform vec3 uOccCenter;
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

float sphereShadow(vec3 p, vec3 center, float radius, vec3 lightDir) {
  vec3 toCenter = center - p;
  float tca = dot(toCenter, lightDir);
  if (tca < 0.0) return 0.0;
  float d2 = dot(toCenter, toCenter) - tca * tca;
  return d2 < radius * radius ? 1.0 : 0.0;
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

  // on では右半分(x>0)だけにバイアスを入れ、左半分の縞と並べて比べる図にする
  float bias = uBias * uOn * step(0.0, vPosW.x);
  vec3 tang1 = normalize(cross(vec3(0.0, 1.0, 0.0), L));
  vec3 tang2 = cross(L, tang1);
  vec2 uvLight = vec2(dot(vPosW, tang1), dot(vPosW, tang2));
  vec2 texelCenter = (floor(uvLight / uTexel) + 0.5) * uTexel;
  float planeD = dot(N, vPosW);
  float denomNL = max(dot(L, N), 0.05);
  float depthCenter = (planeD - texelCenter.x * dot(tang1, N) - texelCenter.y * dot(tang2, N)) / denomNL;
  float stored = depthCenter;
  float depthHere = dot(vPosW, L);
  float acne = depthHere + bias < stored ? 1.0 : 0.0;
  float castShadow = sphereShadow(vPosW + L * bias * 0.6, uOccCenter, 0.55, L);
  float shadow = max(acne, castShadow);
  col = uBaseColor * (amb * 0.35 + uLightColor * ndl * (1.0 - shadow * 0.85)) / PI;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
