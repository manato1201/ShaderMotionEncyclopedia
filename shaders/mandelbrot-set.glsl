// マンデルブロ集合
// 複素平面の各点で z²+c を繰り返し、発散までの回数で色を付ける。境界へズームするほど同じ渦巻き構造が現れ続ける、フラクタルの代表的な絵になる。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(全体像で静止)。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(10)
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off
uniform float uAmount;       // 効果の進み具合 0..1
uniform float uZoom; // @default 1.0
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
uniform float uZoom; // @default 1.0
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
vec2 center = vec2(-0.743643887, 0.131825904);
 float scale = 1.55 / max(uZoom, 1.0);
 vec2 c = center + (vUv - 0.5) * vec2(scale * 1.5, scale);
 vec2 z = vec2(0.0);
 float iter = 0.0;
 for (int i = 0; i < 120; i++) {
   z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
   if (dot(z, z) > 256.0) break;
   iter += 1.0;
 }
 float smoothIter = iter - log2(max(log2(dot(z, z)), 1.0)) + 4.0;
 float m = smoothIter / 40.0;
 vec3 pal = 0.5 + 0.5 * cos(6.2831853 * (m + vec3(0.00, 0.10, 0.20)));
 col = mix(pal * (0.35 + 0.65 * clamp(m, 0.0, 1.0)), vec3(0.02, 0.02, 0.05), step(119.0, iter));
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
