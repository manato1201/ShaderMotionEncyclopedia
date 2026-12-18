// エイムオフセット
// 脚と腰の向きを固定したまま、上半身だけをヨーとピッチで回して照準を合わせる。移動する標的を銃口が追い続け、下半身は構えたままなので射撃姿勢のブレンドとして読める。
// @harness geometry=boxes
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(上半身は正面固定(標的を外す))。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(8) // @default 8
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off // @default 1
uniform float uAmount;       // 効果の進み具合 0..1 // @default 1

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
float ph = uTime / 8.0 * 6.2831853;
 float yaw = atan(sin(ph) * 2.3, 3.4 - cos(ph) * 0.5) * uOn;
 float pitch = sin(ph * 2.0 + 1.0) * 0.30 * uOn;
 float upper = smoothstep(0.80, 0.95, pos.y);
 float cy = cos(yaw * upper), sy = sin(yaw * upper);
 pos.xz = mat2(cy, -sy, sy, cy) * pos.xz;
 float cp = cos(pitch * upper), sp = sin(pitch * upper);
 vec2 yz = vec2(pos.y - 0.85, pos.z);
 pos.y = 0.85 + yz.x * cp - yz.y * sp;
 pos.z = yz.x * sp + yz.y * cp;
 vFlash = upper * uOn * 0.4;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1

uniform vec3 uCamPos; // @default 0,1.4,6
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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
 float dif = 0.30 + 0.70 * max(dot(N, normalize(uLightDir)), 0.0);
 col = mix(vec3(0.85, 0.82, 0.78) * dif, vec3(1.0, 0.85, 0.45), clamp(vFlash, 0.0, 1.0));
 col *= 0.75 + 0.25 * clamp(vWorld.y / 3.0, 0.0, 1.0);
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
