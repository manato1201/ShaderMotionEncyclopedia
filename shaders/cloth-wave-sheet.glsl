// 布の波打つシート(頂点シェーダー)
// deform 関数が変形の芯。uAmount が進み具合、uStrength が強さ、uOn = 0 が比較の off。
// 法線は、変形後の位置を接線方向へ少しずらした差分(有限差分)から求め直す。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
uniform float uAmount;
uniform float uStrength;
uniform float uOn;

varying vec3 vObjPos;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

vec3 deform(vec3 p) {
  float w = clamp((0.75 - p.y) / 1.5, 0.0, 1.0);
  if (uOn > 0.5) {
    p.z += sin(p.x * 3.2 - uAmount * 12.5663706 + p.y * 1.8) * uStrength * w;
    p.z += sin(p.x * 7.0 - uAmount * 25.1327412) * 0.03 * w;
    p.x += sin(uAmount * 6.2831853 + p.y * 2.0) * 0.05 * w;
  } else {
    p.z += sin(uAmount * 6.2831853) * 0.08;
  }
  return p;
}

void main() {
  vec3 pd = deform(position);
  vec3 helper = abs(normal.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tang = normalize(cross(helper, normal));
  vec3 bitan = cross(normal, tang);
  float eps = 0.01;
  vec3 n = normalize(cross(deform(position + tang * eps) - pd, deform(position + bitan * eps) - pd));
  if (dot(n, normal) < 0.0) n = -n;

  vObjPos = position;
  vUv = uv;
  vec4 world = modelMatrix * vec4(pd, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform vec3 uLineColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vObjPos;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);

  // 模様は変形前の座標で決める(形と一緒に動く)
  float accentMix = 0.0;
  float shade = 1.0;
  float chk = mod(floor(vUv.x * 10.0) + floor(vUv.y * 7.0), 2.0);
  shade = 0.88 + 0.12 * chk;
  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  accentMix = (1.0 - smoothstep(0.015, 0.04, edge)) * 0.9;

  vec3 base = uBaseColor * shade;
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uLineColor * (0.35 + 0.65 * ndl) * 1.5, accentMix);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
