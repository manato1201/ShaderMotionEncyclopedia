// 上向きの面に積もる雪
// 法線の Y 成分にしきい値を置き、上を向いた面だけを雪の色にする。
// Three.js の ShaderMaterial 用。光と霧は舞台と共通の uniform を渡す。
//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;
  vec3 p = position;
  vec3 n = normal;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uOn; // @default 1
uniform float uThreshold; // @default 0.55
uniform float uWidth; // @default 0.18
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vnoise(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1,0,0)), u.x);
  float b = mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), u.x);
  float c = mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), u.x);
  float d = mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), u.x);
  return mix(mix(a,b,u.y), mix(c,d,u.y), u.z);
}
void main() {
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float wobble = (vnoise(vObjPos * 5.0) - 0.5) * 0.16;
  float snow = smoothstep(uThreshold - uWidth, uThreshold + uWidth, N.y + wobble) * uOn;
  vec3 rock = vec3(0.36, 0.34, 0.33) * (0.8 + 0.4 * vnoise(vObjPos * 8.0));
  vec3 snowCol = vec3(0.92, 0.95, 1.0);
  vec3 albedo = mix(rock, snowCol, snow);
  float glint = step(0.992, hash13(floor(vObjPos * 90.0) + floor(mod(uTime, 6.0) * 3.0))) * snow;
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265
           + vec3(1.0) * glint * 0.8;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
