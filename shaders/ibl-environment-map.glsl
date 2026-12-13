// IBL(環境マップによる照明)
// 反射方向で環境の景色を引き、粗さに応じて鋭い景色とぼけた景色を混ぜる。ここでは景色を式で作っている。
// 比較用に uOn = 0 で環境光を消し、拡散と直接光だけにする。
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
uniform float uRoughness;
uniform float uMetalness;
uniform float uEnvStrength;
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

vec3 envColor(vec3 dir, float rough) {
  float horizon = smoothstep(-0.25, 0.08, dir.y);
  vec3 ground = vec3(0.05, 0.045, 0.04);
  vec3 sky = mix(vec3(0.55, 0.42, 0.30), vec3(0.16, 0.30, 0.48), smoothstep(0.0, 0.75, dir.y));
  vec3 sharp = mix(ground, sky, horizon);
  vec3 sunDir = normalize(vec3(-0.55, 0.62, 0.45));
  float sun = pow(max(dot(dir, sunDir), 0.0), 220.0) * 3.0;
  float band = smoothstep(0.55, 0.75, dir.x) * smoothstep(0.35, 0.05, abs(dir.y - 0.22));
  sharp += vec3(1.0, 0.92, 0.80) * sun + vec3(0.9, 0.95, 1.0) * band * 0.8;
  vec3 blurred = mix(ground, mix(vec3(0.42, 0.36, 0.30), vec3(0.24, 0.34, 0.46), smoothstep(-0.2, 0.8, dir.y)), horizon);
  return mix(sharp, blurred, clamp(rough * 1.6, 0.0, 1.0));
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

  vec3 reflDir = reflect(-V, N);
  vec3 env = envColor(reflDir, uRoughness) * uEnvStrength * uOn;
  vec3 f0 = mix(vec3(0.04), uBaseColor, uMetalness);
  vec3 fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);
  vec3 diffuse = uBaseColor * (1.0 - uMetalness) * (amb * 0.3 + uLightColor * ndl) / PI;
  float directSpec = pow(max(dot(N, H), 0.0), 64.0) * 0.4 * smoothstep(0.0, 0.08, ndl);
  col = diffuse + env * fres + uLightColor * directSpec * (1.0 - uMetalness * 0.6);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
