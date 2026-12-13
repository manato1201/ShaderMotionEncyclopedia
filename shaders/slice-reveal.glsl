// 横の帯がずれて集まる出現(GLSL)
// 横の帯ごとに遅延を付け、左右交互の位置から滑り込ませて組み立てる。
// 滑り込み始めた帯ほど縁を強く光らせ、着くと消す。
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
  float bands = max(uParam, 1.0);
  float band = floor(clamp((position.y + 0.68) / 1.36, 0.0, 0.999) * bands);
  float delay = bands > 1.0 ? band / (bands - 1.0) * 0.6 : 0.0;
  float local = clamp((uProgress - delay) / 0.4, 0.0, 1.0);
  vLocal = local;
  float eased = local * local * (3.0 - 2.0 * local);
  float dir = mod(band, 2.0) < 0.5 ? -1.0 : 1.0;
  vec3 pos = position;
  if (uFade < 0.5) pos.x += (1.0 - eased) * dir * 1.1;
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
  float field = clamp((vObjPos.y + 0.68) / 1.36, 0.0, 1.0) * 0.6;
  float alpha = uFade > 0.5 ? uProgress : 1.0;
  if (alpha < 0.004) discard;
  if (uFade < 0.5 && vLocal <= 0.001) discard;
  float edge = uFade > 0.5 ? 0.0 : (1.0 - smoothstep(0.0, 0.35, vLocal)) * step(0.001, vLocal);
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
