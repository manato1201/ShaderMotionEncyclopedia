// ピクセル化して消える
// 物体の座標を升目に区切り、升目ごとの乱数がしきい値を下回った画素を discard で捨てる。
// uFade = 1 は比較用で、透明度で一様に消す。光と霧の uniform は舞台と共通の値を渡す。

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
uniform float uProgress;
uniform float uCell;
uniform float uFade;

uniform vec3 uBaseColor;
uniform vec3 uAccentColor;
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
vec3 shade(vec3 base, float accentMix) {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uAccentColor * accentMix;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}

varying vec3 vObjPos;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

void main() {
  float alpha = 1.0;
  float edge = 0.0;
  if (uFade > 0.5) {
    alpha = 1.0 - uProgress;
    if (alpha < 0.004) discard;
  } else {
    vec3 cell = floor(vObjPos / uCell);
    float n = hash13(cell);
    if (n < uProgress) discard;
    edge = (1.0 - smoothstep(uProgress, uProgress + 0.04, n)) * smoothstep(0.0, 0.04, uProgress);
  }
  vec3 col = shade(uBaseColor, edge * 0.35);
  gl_FragColor = vec4(col, alpha);
}
