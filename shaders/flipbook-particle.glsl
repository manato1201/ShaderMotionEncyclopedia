// フリップブック粒子
// 4×4 アトラスのコマを粒子の寿命で進め、隣のコマと混ぜる(フレームブレンド)。
// ビルボードは視線に正対させ、回転は粒子ごとに与える。
// uOn = 0 では真ん中のコマ固定(比較用)。Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uSpeed;
uniform float uSize;
attribute vec3 aBase;
attribute float aRand;
varying float vAge;
varying float vRand;
void main() {
  vUv = uv;
  float phase = uTime / uLoop;
  float age = fract(phase * uSpeed + aRand);
  vAge = age;
  vRand = aRand;
  vec3 center = aBase;
  center.y += age * 2.35;
  center.x += sin(age * 5.0 + aRand * 6.2831853) * 0.16 * age + age * age * 0.55;
  center.z += cos(age * 4.0 + aRand * 9.0) * 0.10 * age;
  float size = mix(0.5, 1.85, pow(age, 0.8)) * uSize * (0.8 + aRand * 0.45);
  float rot = aRand * 6.2831853 + age * (aRand > 0.5 ? 1.4 : -1.4);
  vec2 corner = position.xy;
  float ca = cos(rot), sa = sin(rot);
  corner = mat2(ca, -sa, sa, ca) * corner;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 pos = center + (right * corner.x + up * corner.y) * size;
  vec3 nrm = normalize(cameraPosition - center);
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
uniform float uSpeed;  // 1 ループの寿命周期数(整数)
uniform float uSize;  // 粒子の大きさの倍率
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

uniform sampler2D uAtlas;
varying float vAge;
varying float vRand;
vec4 sampleFrame(float frame, vec2 uv) {
  vec2 cell = vec2(mod(frame, 4.0), floor(frame / 4.0));
  // テクスチャは上下反転しているので行を逆にする
  cell.y = 3.0 - cell.y;
  return texture2D(uAtlas, (cell + uv) / 4.0);
}
void main() {
  float frameF = vAge * 15.0;
  float f0 = floor(frameF);
  float blend = fract(frameF);
  vec4 a = sampleFrame(f0, vUv);
  vec4 b = sampleFrame(min(f0 + 1.0, 15.0), vUv);
  vec4 tex = mix(a, b, blend);
  vec4 fixedFrame = sampleFrame(7.0, vUv);
  tex = mix(fixedFrame, tex, uOn);
  float fade = sin(3.14159 * clamp(vAge, 0.0, 1.0));
  // 根元は火の照り返しで暖かく、上は灰色に
  vec3 smokeCol = mix(vec3(0.30, 0.22, 0.18), vec3(0.40, 0.43, 0.48), smoothstep(0.0, 0.55, vAge));
  smokeCol *= 0.85 + 0.3 * vRand;
  vec3 col = smokeCol * (0.55 + 0.45 * vUv.y);
  float alpha = tex.a * fade * 0.72;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(applyFog(col), alpha);
}
