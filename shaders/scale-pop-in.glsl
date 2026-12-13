// 弾んで大きくなる出現(行き過ぎつき)(GLSL)
// 遅延つきの easeOutBack 倍率で頂点を中心から拡縮し、行き過ぎてから定寸へ戻す。
// 出現の途中(local が小さい間)だけ縁の色を足すと、弾む過程が読める。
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
  float local = clamp((uProgress - uDelay) / 0.35, 0.0, 1.0);
  vLocal = local;
  float c1 = uParam;
  float c3 = c1 + 1.0;
  float back = 1.0 + c3 * pow(local - 1.0, 3.0) + c1 * pow(local - 1.0, 2.0);
  float scale = uFade > 0.5 ? 1.0 : max(back, 0.0);
  vec3 pos = position * scale;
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
  float field = uDelay;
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
