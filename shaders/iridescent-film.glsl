// 薄膜の虹色
// 膜の表裏で反射した光の干渉を、視線と法線の角度で色相が回る形に近似する。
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
uniform float uThickness; // @default 2.4
uniform float uStrength; // @default 0.85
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
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float film = (1.0 - ndv) * uThickness + vnoise(vObjPos * 3.0) * 0.35 + uTime / 6.0;
  vec3 rainbow = 0.55 + 0.45 * cos(6.2831853 * (film + vec3(0.0, 0.33, 0.67)));
  float fres = pow(1.0 - ndv, 2.0);
  vec3 base = vec3(0.16, 0.18, 0.22);
  vec3 filmCol = mix(base, rainbow, clamp(0.35 + fres, 0.0, 1.0));
  vec3 albedo = mix(vec3(0.45, 0.55, 0.62), filmCol, uOn * uStrength + (1.0 - uOn) * 0.0);
  float spec = pow(max(dot(N, H), 0.0), 90.0) * 0.6 * ndl;
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec
           + rainbow * fres * 0.35 * uOn;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
