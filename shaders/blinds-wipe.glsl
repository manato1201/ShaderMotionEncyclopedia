// ブラインドワイプ(横羽根が順に開く)(GLSL)
// 出現の順番を表す値 field(0..1)を場所ごとに作り、進み具合 uProgress を超えた画素を discard で捨てる。
// 境目のすぐ内側だけを縁の色で光らせると、どこまで現れたかが線として読める。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

// @harness geometry=boxes
//== vertex ==
uniform float uProgress;
uniform float uTime;
uniform float uAuto; // @default 1
uniform float uAutoLoop; // @default 6
float autoDrive() { // 検証用の最小の舞台では時間 uTime で動かす。デモは uAuto = 0 で uProgress を直接渡す
  float k = 0.35 + 0.6 * (0.5 - 0.5 * cos(6.2831853 * uTime / uAutoLoop));
  return uAuto > 0.5 ? k : uProgress;
}
uniform float uParam; // @default 7
uniform float uFade; // @default 0
uniform float uDelay; // @default 0
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;
varying float vLocal;

void main() {
  vObjPos = position;
  vUv = uv;
  vLocal = 1.0;
  vec3 pos = position;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uProgress;
uniform float uTime;
uniform float uAuto; // @default 1
uniform float uAutoLoop; // @default 6
float autoDrive() { // 検証用の最小の舞台では時間 uTime で動かす。デモは uAuto = 0 で uProgress を直接渡す
  float k = 0.35 + 0.6 * (0.5 - 0.5 * cos(6.2831853 * uTime / uAutoLoop));
  return uAuto > 0.5 ? k : uProgress;
}
uniform float uParam; // @default 7
uniform float uEdgeWidth; // @default 0.08
uniform float uEdgeGlow; // @default 4
uniform float uFade; // @default 0
uniform float uDelay; // @default 0
uniform float uSide; // @default 1
uniform vec3 uCenter; // @default 0,1.35,0
uniform vec3 uBaseColor; // @default 0.89,0.87,0.84
uniform vec3 uEdgeColor; // @default 0.25,0.85,0.78
uniform vec3 uLightDir; // @default -0.35,0.65,0.45
uniform vec3 uLightColor; // @default 2.6,2.5,2.4
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.005,0.006,0.008
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;
varying float vLocal;

void main() {
  vec3 rel = vPosW - uCenter;
  float shadeMul = 1.0;
  vec3 baseTint = vec3(1.0);
  float bandCoord = (0.85 - rel.y) / 1.7 * max(uParam, 1.0);
  float band = floor(bandCoord);
  float field = clamp(band / max(uParam, 1.0) * 0.55 + (rel.x + 1.1) / 2.2 * 0.45, 0.0, 1.0);
  shadeMul = 0.62 + 0.38 * (1.0 - fract(bandCoord));
  shadeMul *= (1.0 - smoothstep(0.94, 1.0, fract(bandCoord))) * 0.35 + 0.65;
  float alpha;
  float edge = 0.0;
  if (uFade > 0.5) {
    alpha = autoDrive();
    if (alpha < 0.004) discard;
  } else {
    alpha = 1.0;
    float ew = max(uEdgeWidth, 1e-4);
    float cut = autoDrive() * (1.0 + 2.0 * ew) - ew;
    if (field > cut) discard;
    edge = smoothstep(cut - ew, cut, field); // 境界に近いほど 1
  }
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.22 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 base = uBaseColor * baseTint * shadeMul * (gl_FrontFacing ? 1.0 : 0.3);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uEdgeColor * edge * edge * uEdgeGlow;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
