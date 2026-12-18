// PBRマテリアル
// 粗さと金属度で反射の広がりと色を決める物理ベースの材質。同じ形でも、磨いた金属・粗い金属・陶器・ゴムが光の当たり方だけで見分けられるようになる。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(一様な拡散反射だけ)。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off
uniform float uAmount;       // 効果の進み具合 0..1
uniform float uRoughness; // @default 0.35
uniform float uMetalness; // @default 1.0
uniform vec3 uBaseColor; // @default 0.9,0.62,0.25
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vDepth;
varying float vFlash;

void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vFlash = 0.0;

  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uAmount;
uniform float uRoughness; // @default 0.35
uniform float uMetalness; // @default 1.0
uniform vec3 uBaseColor; // @default 0.9,0.62,0.25
uniform vec3 uCamPos;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vDepth;
varying float vFlash;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  vec3 col = vec3(0.0);
  float alpha = 1.0;
vec3 N = normalize(vNormalW);
 vec3 V = normalize(uCamPos - vWorld);
 vec3 L = normalize(uLightDir);
 vec3 H = normalize(L + V);
 float rough = mix(0.95, uRoughness, uOn);
 float metal = uMetalness * uOn;
 float alphaR = max(rough * rough, 0.002);
 float ndl = max(dot(N, L), 0.0);
 float ndv = max(dot(N, V), 0.0);
 float ndh = max(dot(N, H), 0.0);
 float vdh = max(dot(V, H), 0.0);
 float D = alphaR * alphaR / (3.14159265 * pow(ndh * ndh * (alphaR * alphaR - 1.0) + 1.0, 2.0));
 float k = alphaR * 0.5;
 float G = (ndl / (ndl * (1.0 - k) + k)) * (ndv / (ndv * (1.0 - k) + k));
 vec3 F0 = mix(vec3(0.04), uBaseColor, metal);
 vec3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
 vec3 spec = D * G * F / max(4.0 * ndl * ndv, 0.001);
 vec3 diffuse = uBaseColor * (1.0 - metal) / 3.14159265;
 vec3 R = reflect(-V, N);
 float env = pow(clamp(R.y * 0.5 + 0.5, 0.0, 1.0), 2.0) * (1.0 - rough * 0.85);
 col = (diffuse + spec) * uLightColor * ndl
     + uSkyColor * uBaseColor * (1.0 - metal) * 0.35
     + F * env * (0.25 + metal * 0.9);
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
