// 水彩画風
// 風景の色面の境界をノイズでにじませ、縁に顔料が溜まる濃い輪郭と紙の粒を重ねる。平坦な色面の絵が、水を含んだ紙に描いた水彩画の質感に変わる。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(平坦な色面の風景)。Three.js の ShaderMaterial 用。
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
vec2 p = vUv;
 float bleed = (noise2(p * 9.0) - 0.5) * 0.07 * uOn;
 float wob = sin(p.x * 9.0 + uTime / uLoop * 6.2831853) * 0.004 * uOn;
 float sky = smoothstep(0.52, 0.56, p.y + bleed);
 float farM = smoothstep(0.40, 0.44, p.y + 0.10 * sin(p.x * 5.0 + 1.0) + bleed);
 float nearM = smoothstep(0.22, 0.26, p.y + 0.08 * sin(p.x * 7.0 + 3.0) + bleed);
 float field = smoothstep(0.10, 0.14, p.y + bleed * 0.5);
 vec3 colr = vec3(0.30, 0.50, 0.82);
 colr = mix(vec3(0.16, 0.30, 0.55), colr, sky);
 colr = mix(vec3(0.10, 0.32, 0.20), colr, farM);
 colr = mix(vec3(0.05, 0.26, 0.11), colr, nearM);
 colr = mix(vec3(0.52, 0.42, 0.13), colr, field);
 float sunD = length((p - vec2(0.74, 0.74)) * vec2(1.4, 1.0));
 colr = mix(vec3(0.95, 0.62, 0.14), colr, smoothstep(0.10, 0.16 + bleed, sunD));
 float cloud = smoothstep(0.10, 0.03, length((p - vec2(0.28 + wob, 0.80)) * vec2(1.0, 2.6)));
 colr = mix(colr, vec3(0.97), cloud * 0.85);
 float edge = 0.0;
 edge += exp(-abs(p.y + 0.10 * sin(p.x * 5.0 + 1.0) - 0.42) * 60.0);
 edge += exp(-abs(p.y + 0.08 * sin(p.x * 7.0 + 3.0) - 0.24) * 60.0);
 edge += exp(-abs(sunD - 0.13) * 50.0);
 colr *= 1.0 - clamp(edge, 0.0, 1.0) * 0.28 * uOn;
 float mottle = 0.92 + 0.16 * noise2(p * 14.0);
 colr *= mix(1.0, mottle, uOn);
 float grain = hash21(floor(p * 420.0));
 colr *= mix(1.0, 0.94 + 0.10 * grain, uOn);
 col = colr;
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
