// クレーンショット
// カメラをクレーンの腕に載せて、低い位置から弧を描いて高く上がりながら被写体を回り込む。高さと角度が同時に変わり、手前の屋上から街全体へ視界が開ける撮影の動きになる。
// @harness geometry=boxes
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// uOn = 0 は比較の off(低い位置で固定)。Three.js の ShaderMaterial 用。
// position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(10) // @default 10
uniform float uOn;           // 1 = 効果あり / 0 = 比較の off // @default 1
uniform float uAmount;       // 効果の進み具合 0..1 // @default 1

varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vDepth;
varying float vFlash;

mat4 perspective(float fovy, float aspect, float near, float far) {
  float f = 1.0 / tan(fovy * 0.5);
  return mat4(f / aspect, 0.0, 0.0, 0.0, 0.0, f, 0.0, 0.0,
    0.0, 0.0, (far + near) / (near - far), -1.0, 0.0, 0.0, 2.0 * far * near / (near - far), 0.0);
}
mat4 lookAt(vec3 eye, vec3 target, vec3 up) {
  vec3 z = normalize(eye - target);
  vec3 x = normalize(cross(up, z));
  vec3 y = cross(z, x);
  return mat4(x.x, y.x, z.x, 0.0, x.y, y.y, z.y, 0.0, x.z, y.z, z.z, 0.0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1.0);
}
void main() {
  vUv = uv;
float ct = mod(uTime, 10.0);
 float cu = ct < 6.0 ? clamp((ct - 1.0) / 4.0, 0.0, 1.0) : 1.0 - clamp((ct - 6.0) / 4.0, 0.0, 1.0);
 cu = cu < 0.5 ? 4.0 * cu * cu * cu : 1.0 - pow(-2.0 * cu + 2.0, 3.0) / 2.0;
 cu *= uOn;
 float az = radians(-32.0 + cu * 64.0);
 float rr = 6.8 + cu * 1.2;
 vec3 eye = vec3(sin(az) * rr, 1.3 + cu * 3.9, cos(az) * rr);
 vec3 look = vec3(0.0, 1.1, 0.0);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vDepth = length(eye - world.xyz);
  vFlash = 0.0;
  gl_Position = perspective(radians(42.0), 1.6, 0.05, 100.0) * lookAt(eye, look, vec3(0.0, 1.0, 0.0)) * world;
}

//== fragment ==
uniform float uTime;
uniform float uLoop; // @default 10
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
