// 濡れた表面
// 水の膜で散乱が減る分だけ拡散を暗くし、鏡面を強く鋭くする。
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
uniform float uWetness; // @default 1
uniform float uDarken; // @default 0.55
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
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float patchAmt = smoothstep(0.35, 0.75, vnoise(vObjPos * 4.0));
  float wet = uOn * uWetness * (0.55 + 0.45 * patchAmt);
  vec3 dry = vec3(0.62, 0.58, 0.52);
  vec3 albedo = dry * mix(1.0, uDarken, wet);
  float power = mix(24.0, 180.0, wet);
  float specAmt = mix(0.25, 1.2, wet);
  float spec = pow(max(dot(N, H), 0.0), power) * specAmt * ndl;
  float drop = step(0.985, hash13(floor(vObjPos * 40.0) + floor(mod(uTime, 6.0) * 2.0)));
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec
           + vec3(0.8, 0.9, 1.0) * drop * wet * 0.6;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
