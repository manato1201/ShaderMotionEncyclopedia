// 呼吸の拡縮(頂点シェーダー)
// deform 関数が変形の芯。呼吸の進み具合は uTime と uLoop から作る(1 ループ = 1 呼吸)。
// uStrength が強さ、uOn = 0 が比較の off。on は横 +10%・縦 +3%、off は全身 +6.5% まで膨らむ。
// 法線は、変形後の位置を接線方向へ少しずらした差分(有限差分)から求め直す。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 6
uniform float uStrength; // @default 1
uniform float uOn; // @default 1

varying vec3 vObjPos;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

float breathAmount() {
  float ph = mod(uTime, uLoop) / uLoop;
  return 0.5 - 0.5 * cos(ph * 6.2831853);
}
vec3 deform(vec3 p) {
  float amount = breathAmount() * uStrength;
  float sx = uOn > 0.5 ? 1.0 + 0.10 * amount : 1.0 + 0.065 * amount;
  float sy = uOn > 0.5 ? 1.0 + 0.03 * amount : 1.0 + 0.065 * amount;
  p.x *= sx;
  p.z *= sx;
  p.y *= sy;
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
uniform vec3 uBaseColor; // @default 0.35,0.75,0.72
uniform vec3 uLineColor; // @default 0.98,0.80,0.35
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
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
  accentMix = 1.0 - smoothstep(0.09, 0.16, abs(vObjPos.y));
  shade = 0.95;

  vec3 base = uBaseColor * shade;
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uLineColor * (0.35 + 0.65 * ndl) * 1.5, accentMix);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
