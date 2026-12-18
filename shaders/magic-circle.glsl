// 魔法陣
// 地面の円盤に、同心円・放射状のルーン刻み・内接する多角形の線を距離関数で描き、層ごとに逆向きへ回す。中央の結晶が浮上し光の粒子が立ち上ると、召喚の魔法陣として読める。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(ただの石の円盤)。Three.js の ShaderMaterial 用。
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
vec2 p = (vUv - 0.5) * 2.0;
 float r = length(p);
 float ang = atan(p.y, p.x);
 float ph = uTime / uLoop * 6.2831853;
 float glow = 0.0;
 glow += smoothstep(0.035, 0.0, abs(r - 0.92));
 glow += smoothstep(0.025, 0.0, abs(r - 0.78));
 glow += smoothstep(0.03, 0.0, abs(r - 0.45));
 float seg = floor((ang + ph) / 6.2831853 * 36.0);
 float tickLen = 0.05 + 0.06 * hash21(vec2(seg, 3.0));
 float tick = step(abs(fract((ang + ph) / 6.2831853 * 36.0) - 0.5), 0.16)
   * smoothstep(tickLen, 0.0, abs(r - 0.85));
 glow += tick * 0.9;
 float a6 = mod(ang - ph * 2.0, 6.2831853 / 6.0) - 3.14159265 / 6.0;
 float hexD = abs(cos(a6) * r - 0.60);
 glow += smoothstep(0.028, 0.0, hexD);
 glow += smoothstep(0.02, 0.0, abs(r - 0.18)) * 0.8;
 float pulse = 0.75 + 0.25 * sin(ph * 4.0);
 vec3 stone = mix(vec3(0.10,0.11,0.13), vec3(0.17,0.18,0.20), noise2(p * 5.0));
 vec3 rune = vec3(0.25, 0.95, 0.85) * glow * pulse * 2.2;
 col = stone + rune * uOn;
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
