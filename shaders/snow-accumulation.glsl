// 積雪
// 上を向いた面ほど雪が積もる、という法線の向きの判定に、ノイズで崩した境界と厚みの押し出しを重ねる。屋根・岩・松の枝の上に白い層が少しずつ厚くなり、降雪と合わせて冬の景色になる。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(雪のない屋根と岩)。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off
uniform float uAmount;       // 効果の進み具合 0..1
uniform vec3 uSnowColor; // @default 0.92,0.95,1.0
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
float up = smoothstep(0.2, 0.9, nrm.y);
 pos += nrm * up * uAmount * uOn * 0.09;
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
uniform vec3 uSnowColor; // @default 0.92,0.95,1.0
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
float up = smoothstep(0.35, 0.75, normalize(vNormalW).y);
 float n = noise2(vWorld.xz * 3.0 + vWorld.yy * 2.0);
 float cover = smoothstep(1.05 - uAmount * 0.85, 1.12 - uAmount * 0.85, up * 0.80 + n * 0.30);
 cover *= uOn;
 vec3 base = mix(vec3(0.16,0.13,0.11), vec3(0.30,0.24,0.19), noise2(vWorld.xy * 4.0));
 vec3 N = normalize(vNormalW);
 float dif = 0.35 + 0.65 * max(dot(N, normalize(uLightDir)), 0.0);
 vec3 snow = uSnowColor * dif;
 float sparkle = step(0.997, hash21(floor(vWorld.xz * 90.0) + floor(vWorld.yy * 90.0)));
 snow += sparkle * 0.6 * cover;
 col = mix(base * dif, snow, cover);
 alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
