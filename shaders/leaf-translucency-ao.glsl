// 葉の透過光と AO
// 逆光で葉が透ける: 透過量は pow(max(dot(視線, -光の向き),0),4) に、
// 縁ほど薄い厚みと葉脈の影を掛ける。AO は根元・折り目・重なり(aAO)で落とす。
// uOn = 0 では透過も AO もなく、逆光の黒いシルエットになる(比較用)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
attribute float aRand;
attribute float aAO;
varying float vRand;
varying float vAO;
void main() {
  vUv = uv;
  vRand = aRand;
  vAO = aAO;
  vec3 local = position;
  float phase = uTime / uLoop * 6.28318530718;
  local.z += sin(phase * 2.0 + aRand * 6.2831853) * 0.02 * uv.y;
  vec4 inst = instanceMatrix * vec4(local, 1.0);
  vec3 pos = inst.xyz;
  vec3 nrm = normalize(mat3(instanceMatrix) * normal);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uTranslucency;  // 透過光の強さ
uniform float uAO;  // 根元と重なりの AO の強さ
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
// 拡散+半球環境光+霧。albedo は線形色
vec3 shade(vec3 albedo, vec3 n) {
  float ndl = max(dot(n, uLightDir), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
  return albedo * (uLightColor * ndl * 0.52 + amb * 0.75);
}
vec3 applyFog(vec3 col) {
  float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f * f);
}

varying float vRand;
varying float vAO;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  float across = abs(vUv.x - 0.5) * 2.0; // 0=中心の葉脈, 1=縁
  // アルベド: 緑の濃淡+葉脈
  vec3 albedo = mix(vec3(0.03, 0.12, 0.03), vec3(0.09, 0.24, 0.05), vUv.y);
  albedo *= 0.85 + 0.3 * vRand;
  float vein = exp(-pow(across / 0.06, 2.0));
  float sideVeins = pow(0.5 + 0.5 * sin((vUv.y * 14.0 - across * 3.0) * 3.14159), 6.0) * (1.0 - across);
  albedo *= 1.0 - 0.25 * vein - 0.12 * sideVeins;
  vec3 col = shade(albedo, n);
  // 透過光: 視線が光源を向くほど強く、薄い縁ほど透ける。葉脈は影になる
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float back = pow(max(dot(viewDir, -uLightDir), 0.0), 4.0);
  float thickness = 0.35 + 0.65 * (1.0 - across);
  vec3 transCol = mix(vec3(0.35, 0.75, 0.12), vec3(0.75, 0.85, 0.25), vUv.y);
  float trans = back * (1.15 - thickness) * uTranslucency;
  trans *= 1.0 - 0.55 * vein - 0.3 * sideVeins;
  col += transCol * trans * uLightColor * 0.55 * uOn;
  // AO: 根元・折り目の谷・重なり
  float ao = (1.0 - uAO * 0.55 * (1.0 - smoothstep(0.0, 0.45, vUv.y)))
           * (1.0 - uAO * 0.30 * exp(-pow(across / 0.22, 2.0)))
           * (1.0 - uAO * 0.6 * vAO);
  col *= mix(1.0, ao, uOn);
  gl_FragColor = vec4(applyFog(col), 1.0);
}
