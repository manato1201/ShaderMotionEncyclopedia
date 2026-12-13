// ひび割れの模様
// Worley ノイズの F2-F1 が小さい所(セルの境目)を線にして、ひびに見せる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
void main() {
  vObjPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uCellScale;  // セルの細かさ
uniform float uCrackWidth; // ひびの線の幅(F2-F1 の幅)
uniform float uOn;         // 比較用: 0 = 一様な面
uniform float uTime;       // 秒。線の光の脈打ちに使う
uniform vec3 uBaseColor;
uniform vec3 uCrackColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
vec3 shade(vec3 base, vec3 N, vec3 posW, float depth, float specPow, float specAmt) {
  vec3 V = normalize(cameraPosition - posW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), specPow) * specAmt * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  float fog = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}
vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
// 戻り値: x = F1、y = F2、z = 一番近いセルの色のばらつき
vec3 worley(vec3 p) {
  vec3 ip = floor(p);
  float f1 = 8.0;
  float f2 = 8.0;
  float id = 0.0;
  for (int x = -1; x <= 1; x++)
  for (int y = -1; y <= 1; y++)
  for (int z = -1; z <= 1; z++) {
    vec3 g = ip + vec3(float(x), float(y), float(z));
    vec3 o = hash33(g);
    float d = length(g + o - p);
    if (d < f1) { f2 = f1; f1 = d; id = o.x; }
    else if (d < f2) { f2 = d; }
  }
  return vec3(f1, f2, id);
}
void main() {
  vec3 w = worley(vObjPos * uCellScale);
  float crack = (1.0 - smoothstep(0.0, uCrackWidth, w.y - w.x)) * uOn;
  float tint = mix(0.92, 1.08, w.z);
  vec3 base = uBaseColor * mix(tint, 1.0, 1.0 - uOn);
  base *= 1.0 - 0.75 * crack;
  vec3 N = normalize(vNormalW);
  vec3 col = shade(base, N, vPosW, vDepth, 24.0, 0.1);
  float pulse = 0.55 + 0.45 * sin(uTime * 1.0472);   // 6 秒で 1 周
  col += uCrackColor * crack * crack * 1.6 * pulse;
  gl_FragColor = vec4(col, 1.0);
}
