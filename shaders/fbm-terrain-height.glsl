// fBm の地形(重ねたノイズで高さを作る)
// 模様は物体の座標で取る(物が回っても模様は滑らない)。pattern() が値(0..1)と差し色の強さを返し、
// uOn = 0 のときは比較用の patternOff() に切り替わる。位相 uPhase で模様が少し漂い、2π で元に戻る。
// Three.js の ShaderMaterial 用。光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== common ==
uniform float uScale;   // 模様の細かさ
uniform float uPhase;   // 漂いの位相(ラジアン)
uniform float uOn;      // 比較用: 0 = off / 1 = on
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uAccentColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float gnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(hash33(i) * 2.0 - 1.0, f);
  float n100 = dot(hash33(i + vec3(1, 0, 0)) * 2.0 - 1.0, f - vec3(1, 0, 0));
  float n010 = dot(hash33(i + vec3(0, 1, 0)) * 2.0 - 1.0, f - vec3(0, 1, 0));
  float n110 = dot(hash33(i + vec3(1, 1, 0)) * 2.0 - 1.0, f - vec3(1, 1, 0));
  float n001 = dot(hash33(i + vec3(0, 0, 1)) * 2.0 - 1.0, f - vec3(0, 0, 1));
  float n101 = dot(hash33(i + vec3(1, 0, 1)) * 2.0 - 1.0, f - vec3(1, 0, 1));
  float n011 = dot(hash33(i + vec3(0, 1, 1)) * 2.0 - 1.0, f - vec3(0, 1, 1));
  float n111 = dot(hash33(i + vec3(1, 1, 1)) * 2.0 - 1.0, f - vec3(1, 1, 1));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
             mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z) * 1.4;
}

float fbm(vec3 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    v += amp * gnoise(p);
    p = p * 2.02 + vec3(11.3, 7.1, 5.7);
    amp *= 0.5;
  }
  return v;
}


float heightAt(vec3 p) {
  float h = mix(gnoise(p) * 0.5, fbm(p), uOn);
  return clamp(h * 0.5 + 0.5, 0.0, 1.0);
}
vec2 pattern(vec3 p, vec3 n) {
  float h = heightAt(p);
  float band = abs(fract(h * 8.0) - 0.5);
  float line = 1.0 - smoothstep(0.42, 0.5, band);
  return vec2(h, line * 0.55);
}
vec2 patternOff(vec3 p, vec3 n) {
  return pattern(p, n);
}

//== vertex ==

varying vec3 vObjPos;
varying vec3 vNormalO;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;
  vNormalO = normal;
  vec3 p = position * uScale;
  float h = heightAt(p);
  float e = 0.06;
  float hx = heightAt(p + vec3(e, 0.0, 0.0)) - h;
  float hy = heightAt(p + vec3(0.0, e, 0.0)) - h;
  vec3 displaced = position + normal * h * 0.38;
  vec3 nObj = normalize(normal - vec3(hx, hy, 0.0) * (0.38 * uScale / e) * 0.35);
  vec4 world = modelMatrix * vec4(displaced, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nObj);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
varying vec3 vObjPos;
varying vec3 vNormalO;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 p = vObjPos * uScale + vec3(sin(uPhase), 0.0, cos(uPhase) - 1.0) * 0.18;
  vec3 nObj = normalize(vNormalO);
  vec2 pat = uOn > 0.5 ? pattern(p, nObj) : patternOff(p, nObj);
  vec3 albedo = mix(uColorA, uColorB, clamp(pat.x, 0.0, 1.0));

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.12 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uAccentColor * 1.9, clamp(pat.y, 0.0, 1.0));

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
