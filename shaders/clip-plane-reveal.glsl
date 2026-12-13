// クリッピング平面で断面を見せて現れる(GLSL)
// 出現の順番を表す値 field(0..1)を場所ごとに作り、進み具合 uProgress を超えた画素を discard で捨てる。
// 境目のすぐ内側だけを縁の色で光らせると、どこまで現れたかが線として読める。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uProgress;
uniform float uParam;
uniform float uFade;
uniform float uDelay;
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
uniform float uParam;
uniform float uEdgeWidth;
uniform float uEdgeGlow;
uniform float uFade;
uniform float uDelay;
uniform float uSide;
uniform vec3 uCenter;
uniform vec3 uBaseColor;
uniform vec3 uEdgeColor;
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
varying vec2 vUv;
varying float vDepth;
varying float vLocal;

void main() {
  vec3 rel = vPosW - uCenter;
  float shadeMul = 1.0;
  vec3 baseTint = vec3(1.0);
  float a = radians(uParam);
  vec3 n = normalize(vec3(sin(a), 0.25, cos(a)));
  float field = clamp((dot(rel, n) + 0.8) / 1.6, 0.0, 1.0);
  float alpha;
  float edge = 0.0;
  if (uFade > 0.5) {
    alpha = uProgress;
    if (alpha < 0.004) discard;
  } else {
    alpha = 1.0;
    float ew = max(uEdgeWidth, 1e-4);
    float cut = uProgress * (1.0 + 2.0 * ew) - ew;
    if (field > cut) discard;
    edge = smoothstep(cut - ew, cut, field); // 境界に近いほど 1
  }
  if (!gl_FrontFacing && uFade < 0.5) {
    vec3 capCol = uEdgeColor * uEdgeGlow * 0.35;
    float fog0 = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
    gl_FragColor = vec4(mix(capCol, uFogColor, fog0), alpha);
    return;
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
