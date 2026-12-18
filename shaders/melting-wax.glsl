// 溶ける蝋
// 炎の熱で蝋の上端が溶け、垂れ筋が側面を伝って固まり、受け皿に蝋の池が広がる。溶け進む前線と垂れの長さを時間で進め、炎の揺らぎと合わせるとキャンドルの溶解になる。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(固いままの蝋)。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off
uniform float uAmount;       // 効果の進み具合 0..1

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
float sag = smoothstep(0.55, 1.0, uv.y) * uAmount * uOn;
 pos.y -= sag * 0.06;
 pos.xz *= 1.0 + sag * 0.10;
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
float ang = atan(vWorld.z, vWorld.x);
 float dripSeed = hash21(vec2(floor((ang + 3.14159265) / 6.2831853 * 14.0), 7.0));
 float dripLen = (0.15 + 0.55 * dripSeed) * uAmount * uOn;
 float inDrip = smoothstep(0.24, 0.05, abs(fract((ang + 3.14159265) / 6.2831853 * 14.0) - 0.5))
   * smoothstep(1.0 - dripLen - 0.05, 1.0 - dripLen + 0.05, vUv.y);
 float melt = smoothstep(0.72 - uAmount * 0.25, 0.98, vUv.y + noise2(vWorld.xz * 6.0) * 0.08) * uOn;
 vec3 N = normalize(vNormalW);
 float dif = 0.35 + 0.65 * max(dot(N, normalize(uLightDir)), 0.0);
 vec3 wax = mix(vec3(0.92,0.85,0.72), vec3(0.98,0.80,0.55), melt);
 vec3 V = normalize(uCamPos - vWorld);
 float spec = pow(max(dot(reflect(-normalize(uLightDir), N), V), 0.0), 40.0) * (0.25 + melt * 0.9 + inDrip * 0.6);
 col = wax * dif + spec * vec3(1.0, 0.75, 0.45);
 col = mix(col, vec3(0.82,0.52,0.22) * dif + spec, inDrip * 0.8);
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
