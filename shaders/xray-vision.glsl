// X線透視
// 体の表面をフレネルで青く透かし、走査線が上下する帯の中だけ骨格を強く光らせる。皮膚が半透明になって肋骨・背骨・頭蓋が見える、医療スキャンや透視能力の表現になる。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(不透明な体(骨は見えない))。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off
uniform float uAmount;       // 効果の進み具合 0..1
uniform float uScanY; // @default 0.9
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
uniform float uScanY; // @default 0.9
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
 float fres = pow(1.0 - abs(dot(N, V)), 2.2);
 float band = exp(-pow((vWorld.y - uScanY) * 6.0, 2.0));
 vec3 skin = mix(vec3(0.55,0.42,0.34), vec3(0.15,0.75,0.85), uOn);
 float dif = 0.4 + 0.6 * max(dot(N, normalize(uLightDir)), 0.0);
 col = skin * dif + vec3(0.2,0.9,1.0) * (fres * 0.9 + band * 0.7) * uOn;
 alpha = mix(1.0, 0.16 + fres * 0.4 + band * 0.25, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
