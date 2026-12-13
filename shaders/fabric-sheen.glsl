// 布の光沢(逆フレネル)
// 繊維の毛羽が縁で光を散らす様子を、pow(1 - N・V) の明るさで近似する。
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
uniform float uSheenPower; // @default 2.5
uniform float uSheenAmount; // @default 0.9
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
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float wrap = clamp((dot(N, uLightDir) + 0.5) / 1.5, 0.0, 1.0);
  vec3 cloth = vec3(0.32, 0.10, 0.22);
  float sheen = pow(1.0 - ndv, uSheenPower) * uSheenAmount * uOn;
  float grain = 0.9 + 0.2 * vnoise(vObjPos * 60.0 + vec3(sin(uTime * 6.2831853 / 6.0), 0.0, cos(uTime * 6.2831853 / 6.0)) * 0.15);
  vec3 sheenCol = vec3(0.85, 0.55, 0.70) * grain;
  vec3 col = cloth * (ambient + uLightColor * wrap) / 3.14159265
           + sheenCol * sheen * (0.35 + 0.65 * wrap) * uLightColor / 3.14159265;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
