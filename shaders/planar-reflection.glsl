// 平面反射(床に映る天井の光)
// 床の各点で視線を反射させ、映るはずの天井の絵を引いてくる。反射の向きが正確なので、光の帯が床の上でまっすぐ伸びて見える。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。uOn は比較用(0 = 拡散だけの床)。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

void main() {
  vObjPos = position;
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uOn;
uniform vec3 uBaseColor;
uniform vec3 uAccentColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform float uReflection;
uniform float uRipple;
uniform sampler2D uCeiling;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v / 0.9375;
}
vec3 envColor(vec3 d) {
  float h = d.y * 0.5 + 0.5;
  vec3 c = mix(vec3(0.015, 0.016, 0.02), vec3(0.10, 0.13, 0.17), pow(h, 1.5));
  c += vec3(1.2, 1.1, 0.95) * pow(max(dot(d, normalize(vec3(-0.45, 0.75, 0.48))), 0.0), 90.0) * 2.2;
  c += uAccentColor * pow(max(dot(d, normalize(vec3(0.75, 0.25, -0.4))), 0.0), 24.0) * 0.55;
  c += vec3(0.9) * smoothstep(0.86, 0.98, d.y) * 0.35;
  return c;
}
vec3 specGGX(vec3 N, vec3 V, float rough, vec3 f0, float useFresnel) {
  vec3 L = uLightDir;
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);
  float ndv = max(dot(N, V), 0.001);
  float ndh = max(dot(N, H), 0.0);
  float hdv = max(dot(H, V), 0.0);
  float alpha = max(rough * rough, 0.001);
  float alpha2 = alpha * alpha;
  float denom = ndh * ndh * (alpha2 - 1.0) + 1.0;
  float D = alpha2 / max(3.14159265 * denom * denom, 1e-6);
  float k = alpha * 0.5;
  float G = (ndl / (ndl * (1.0 - k) + k)) * (ndv / (ndv * (1.0 - k) + k));
  vec3 F = mix(f0, vec3(1.0), pow(1.0 - hdv, 5.0) * useFresnel);
  return D * G * F / max(4.0 * ndv * ndl, 0.001) * ndl * uLightColor;
}
vec3 shade(vec3 albedo, vec3 N, vec3 V, float rough, float metal, vec3 f0, float useFresnel) {
  float ndl = max(dot(N, uLightDir), 0.0);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 diffuse = albedo * (1.0 - metal) * (ambient + uLightColor * ndl) / 3.14159265;
  vec3 spec = specGGX(N, V, rough, f0, useFresnel);
  vec3 envF = mix(f0, vec3(1.0), pow(1.0 - ndv, 5.0) * useFresnel);
  vec3 env = envColor(reflect(-V, N)) * envF * (1.0 - rough * 0.8) * 0.7;
  return diffuse + spec + env;
}
mat3 tbnFromUv(vec3 N, vec3 posW, vec2 uv) {
  vec3 dpdx = dFdx(posW);
  vec3 dpdy = dFdy(posW);
  vec2 duvdx = dFdx(uv);
  vec2 duvdy = dFdy(uv);
  vec3 dp2perp = cross(dpdy, N);
  vec3 dp1perp = cross(N, dpdx);
  vec3 T = dp2perp * duvdx.x + dp1perp * duvdy.x;
  vec3 B = dp2perp * duvdx.y + dp1perp * duvdy.y;
  float inv = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return mat3(T * inv, B * inv, N);
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 objPos = vObjPos;
  vec3 posW = vPosW;
  vec2 uv = vUv;
  float onF = uOn;
  vec3 albedo = uBaseColor;
  float rough = 0.45;
  float metal = 0.0;
  vec3 f0 = mix(vec3(0.04), albedo, metal);
  float useFresnel = 1.0;
  vec3 emissive = vec3(0.0);
  vec3 addCol = vec3(0.0);
  float alphaOut = 1.0;
  bool custom = false;
  vec3 customCol = vec3(0.0);

  vec3 nRip = normalize(N + vec3(noise2(posW.xz * 6.0) - 0.5, 0.0, noise2(posW.xz * 6.0 + 13.1) - 0.5) * uRipple * 4.0);
  vec3 dir = reflect(-V, nRip);
  // 反射光線が天井平面(y=2.3)に当たる位置は床の範囲で hit.z ≒ -2.0〜-6.8。
  // 天井の絵が床の中に収まるよう、その範囲をテクスチャの 0..1 に写す(縮尺は絵に合わせた近似)。
  float tHit = (2.3 - posW.y) / max(dir.y, 0.05);
  vec3 hit = posW + dir * tHit;
  vec2 cuv = vec2(hit.x / 5.2 + 0.5, (hit.z + 7.0) / 5.2);
  vec3 ceiling = texture2D(uCeiling, cuv).rgb;
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = mix(0.32, 1.0, pow(1.0 - ndv, 3.0));
  albedo = uBaseColor;
  rough = 0.5;
  addCol = ceiling * fres * uReflection * onF * 1.6;
  if (!custom && metal > 0.0 && f0 == vec3(0.04)) f0 = mix(vec3(0.04), albedo, metal);
  vec3 col = custom ? customCol : shade(albedo, N, V, rough, metal, f0, useFresnel) + emissive + addCol;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alphaOut);
}
