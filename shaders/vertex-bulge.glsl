// 膨らみの変形
// 頂点を法線の向きへ、中心からの距離のガウス重みで押し出す。
// Three.js の ShaderMaterial 用。光と霧は舞台と共通の uniform を渡す。
//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
uniform float uTime; // @default 0
uniform float uOn; // @default 1
uniform float uAmount; // @default 0.35
uniform float uSigma; // @default 0.55
void main() {
  vec3 p = position;
  vec3 n = normal;
  float ang = uTime * 6.2831853 / 6.0;
  vec3 center = normalize(vec3(sin(ang) * 0.8, 0.45, cos(ang) * 0.8));
  float d = length(normalize(position) - center);
  float wgt = exp(-d * d / (2.0 * uSigma * uSigma));
  p += n * (uAmount * uOn * wgt);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 albedo = vec3(0.30, 0.62, 0.58);
  float spec = pow(max(dot(N, H), 0.0), 60.0) * 0.4 * ndl;
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
