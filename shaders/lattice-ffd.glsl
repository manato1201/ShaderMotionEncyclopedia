// 格子変形(FFD)(頂点シェーダー)
// deform 関数が変形の芯。uAmount が進み具合、uStrength が強さ、uOn = 0 が比較の off。
// 法線は、変形後の位置を接線方向へ少しずらした差分(有限差分)から求め直す。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

// @harness geometry=boxes
//== vertex ==
uniform float uAmount;
uniform float uTime;
uniform float uAuto; // @default 1
uniform float uAutoLoop; // @default 6
float autoDrive() { // 検証用の最小の舞台では時間 uTime で動かす。デモは uAuto = 0 で uAmount を直接渡す
  float k = 0.35 + 0.6 * (0.5 - 0.5 * cos(6.2831853 * uTime / uAutoLoop));
  return uAuto > 0.5 ? k : uAmount;
}
uniform float uStrength; // @default 1.0
uniform float uOn; // @default 1

varying vec3 vObjPos;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

vec3 deform(vec3 p) {
  if (uOn < 0.5) {
    p.x += autoDrive() * 0.35;
    return p;
  }
  float ux = clamp(p.x / 1.4 + 0.5, 0.0, 1.0);
  float uy = clamp(p.y / 1.4 + 0.5, 0.0, 1.0);
  float uz = clamp(p.z / 1.4 + 0.5, 0.0, 1.0);
  vec3 off = vec3(0.0, 0.0, 0.0);
  off += vec3(-0.1, 0.05, 0.0) * ((1.0 - ux) * uy * (1.0 - uz));
  off += vec3(0.45, 0.3, -0.15) * (ux * uy * (1.0 - uz));
  off += vec3(0.0, 0.1, 0.2) * ((1.0 - ux) * uy * uz);
  off += vec3(0.6, 0.35, 0.1) * (ux * uy * uz);
  p += off * autoDrive() * uStrength;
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
uniform vec3 uBaseColor; // @default 0.89,0.87,0.84
uniform vec3 uLineColor; // @default 0.25,0.85,0.78
uniform vec3 uLightDir; // @default -0.35,0.65,0.45
uniform vec3 uLightColor; // @default 2.6,2.5,2.4
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.005,0.006,0.008
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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
  vec3 g = abs(fract(vObjPos * 2.14) - 0.5);
  float line = min(min(g.x, g.y), g.z);
  accentMix = (1.0 - smoothstep(0.03, 0.07, line)) * 0.8;
  shade = 0.95;

  vec3 base = uBaseColor * shade;
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uLineColor * (0.35 + 0.65 * ndl) * 1.5, accentMix);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
