// 球と立方体のモーフ
// 中心からの向き dir に対して、球の位置と立方体表面の位置を uMorph で混ぜる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通の値を渡す。

// @harness geometry=boxes
//== vertex ==
uniform float uMorph;
uniform float uTime;
uniform float uAuto; // @default 1
uniform float uAutoLoop; // @default 6
float autoDrive() { // 検証用の最小の舞台では時間 uTime で動かす。デモは uAuto = 0 で uMorph を直接渡す
  float k = 0.35 + 0.6 * (0.5 - 0.5 * cos(6.2831853 * uTime / uAutoLoop));
  return uAuto > 0.5 ? k : uMorph;
}
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
varying float vMorph;

void main() {
  vMorph = autoDrive();
  vec3 dir = normalize(position);
  float m = max(max(abs(dir.x), abs(dir.y)), abs(dir.z));
  vec3 cube = dir / m * 0.5;
  vec3 pos = mix(position, cube, autoDrive());
  vec3 ad = abs(dir);
  vec3 cubeNormal = ad.x >= ad.y && ad.x >= ad.z
    ? vec3(sign(dir.x), 0.0, 0.0)
    : (ad.y >= ad.z ? vec3(0.0, sign(dir.y), 0.0) : vec3(0.0, 0.0, sign(dir.z)));
  vec3 n = normalize(mix(normal, cubeNormal, autoDrive()));
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform vec3 uBaseColor; // @default 0.89,0.87,0.84
uniform vec3 uAccentColor; // @default 0.25,0.85,0.78
uniform vec3 uLightDir; // @default -0.35,0.65,0.45
uniform vec3 uLightColor; // @default 2.6,2.5,2.4
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.005,0.006,0.008
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
vec3 shade(vec3 base, float accentMix) {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uAccentColor * accentMix;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}

varying float vMorph;
void main() {
  gl_FragColor = vec4(shade(uBaseColor, vMorph * 0.12), 1.0);
}
