// 幕が左右に開いて現れる(GLSL)
// ひだの波を頂点で作り、幕の移動と縮小はデモ側の変換で左右へ寄せる。
// 継ぎ目の縁だけを光らせ、開くにつれて弱めると開き始めの位置が読める。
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
  float wave = sin(position.x * uParam) * 0.05 * (1.0 - uProgress * 0.45);
  pos.z += uFade < 0.5 ? wave : sin(position.x * uParam) * 0.05;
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
  float field = clamp(abs(rel.x) / 1.2, 0.0, 1.0);
  shadeMul = 0.5 + 0.5 * (0.5 + 0.5 * sin(vObjPos.x * uParam));
  float alpha = uFade > 0.5 ? 1.0 - uProgress : 1.0;
  if (alpha < 0.004) discard;
  float edge = uFade > 0.5 ? 0.0 : (1.0 - smoothstep(0.0, 0.09, abs(vObjPos.x + uSide * 0.59))) * (1.0 - uProgress);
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
