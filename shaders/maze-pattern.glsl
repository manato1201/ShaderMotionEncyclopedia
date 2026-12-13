// 迷路模様(マスごとに通路を選ぶ)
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

vec2 faceUV(vec3 p, vec3 n) {
  vec3 a = abs(n);
  if (a.x >= a.y && a.x >= a.z) return p.zy;
  if (a.y >= a.z) return p.xz;
  return p.xy;
}


vec2 maze(vec2 uv, float choose) {
  vec2 id = floor(uv);
  vec2 f = fract(uv) - 0.5;
  float h = hash13(vec3(id, 4.7));
  float vertical = step(0.5, mix(0.0, h, choose));
  float d = mix(abs(f.y), abs(f.x), vertical);
  float corridor = 1.0 - smoothstep(0.3, 0.38, d);
  float center = 1.0 - smoothstep(0.0, 0.05, d);
  return vec2(corridor * 0.85, center * 0.9);
}
vec2 pattern(vec3 p, vec3 n) {
  return maze(faceUV(p, n), 1.0);
}
vec2 patternOff(vec3 p, vec3 n) {
  return maze(faceUV(p, n), 0.0);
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
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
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
