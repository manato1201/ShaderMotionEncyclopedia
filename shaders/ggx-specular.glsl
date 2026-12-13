// GGX の鏡面反射(マイクロファセット)
// 微小面の分布 D・遮蔽 G・フレネル F を掛け、4·N·L·N·V で割る。粗さが大きいほど山は広く弱くなる。
// 比較用に uOn = 0 で Blinn-Phong の丸い山 (N·H)^64 に切り替わる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vLocal;
varying vec3 vTangentW;
varying float vDepth;


void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vTangentW = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
  vec4 view = viewMatrix * world;
  vDepth = -view.z;

  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform float uRoughness;
uniform float uF0;
uniform float uSpecStrength;
uniform float uOn; // 比較用: 1 = 技法あり / 0 = なし
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vLocal;
varying vec3 vTangentW;
varying float vDepth;


const float PI = 3.14159265;


void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);
  float ndv = max(dot(N, V), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (amb + uLightColor * ndl) / PI;

  float rough = clamp(uRoughness, 0.03, 1.0);
  float alpha = rough * rough;
  float a2 = alpha * alpha;
  float ndh = max(dot(N, H), 0.0);
  float denom = ndh * ndh * (a2 - 1.0) + 1.0;
  float dist = a2 / (PI * denom * denom);
  float k = (rough + 1.0) * (rough + 1.0) / 8.0;
  float gL = ndl / (ndl * (1.0 - k) + k + 0.0001);
  float gV = ndv / (ndv * (1.0 - k) + k + 0.0001);
  float fres = uF0 + (1.0 - uF0) * pow(1.0 - max(dot(H, V), 0.0), 5.0);
  float ggx = dist * gL * gV * fres / max(4.0 * ndl * ndv, 0.001);
  float blinn = pow(ndh, 64.0) * 0.35;
  float spec = mix(blinn, ggx, uOn) * uSpecStrength;
  col = uBaseColor * (amb + uLightColor * ndl * (1.0 - fres * uOn)) / PI + uLightColor * spec * ndl;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
