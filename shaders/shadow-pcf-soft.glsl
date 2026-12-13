// PCF の柔らかい影(近傍平均)
// 影の判定を近傍 3×3 の 9 点で行い平均する。ここでは球の遮蔽を解析的に判定して、平均の効き方だけを見せる。
// 比較用に uOn = 0 で 1 点判定の硬い影になる。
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
uniform float uPcfRadius;
uniform float uShadowStrength;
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

  vec3 tang1 = normalize(cross(vec3(0.0, 1.0, 0.0), L));
  vec3 tang2 = cross(L, tang1);
  float radius = uPcfRadius * uOn;
  float shadowSum = 0.0;
  for (int i = -1; i <= 1; i++) {
    for (int j = -1; j <= 1; j++) {
      vec3 samplePos = vPosW + (tang1 * float(i) + tang2 * float(j)) * radius;
      shadowSum += sphereShadow(samplePos, uOccCenter, 0.55, L);
    }
  }
  float shadow = shadowSum / 9.0;
  col = uBaseColor * (amb * 0.35 + uLightColor * ndl * (1.0 - shadow * uShadowStrength)) / PI;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
