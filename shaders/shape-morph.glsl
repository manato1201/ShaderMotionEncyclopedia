// 球と立方体のモーフ
// 中心からの向き dir に対して、球の位置と立方体表面の位置を uMorph で混ぜる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通の値を渡す。

//== vertex ==
uniform float uMorph;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
varying float vMorph;

void main() {
  vMorph = uMorph;
  vec3 dir = normalize(position);
  float m = max(max(abs(dir.x), abs(dir.y)), abs(dir.z));
  vec3 cube = dir / m * 0.5;
  vec3 pos = mix(position, cube, uMorph);
  vec3 ad = abs(dir);
  vec3 cubeNormal = ad.x >= ad.y && ad.x >= ad.z
    ? vec3(sign(dir.x), 0.0, 0.0)
    : (ad.y >= ad.z ? vec3(0.0, sign(dir.y), 0.0) : vec3(0.0, 0.0, sign(dir.z)));
  vec3 n = normalize(mix(normal, cubeNormal, uMorph));
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform vec3 uBaseColor;
uniform vec3 uAccentColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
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
