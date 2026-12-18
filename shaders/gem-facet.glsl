// 宝石のファセット
// カットされた宝石の面(ファセット)ごとに、平らな法線で光を返し、色分散と閃光を出す。
// 法線は画面微分(dFdx/dFdy)から求めるので、面ごとに均一な明るさになる。
// uOn = 0 では滑らかな法線のくすんだ石になる(比較用)。回転はデモ側で 1 周/ループ。
// Three.js の ShaderMaterial 用。position・normal と行列は Three.js が渡す。

//== vertex ==
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vDepth;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uSparkle;  // 閃光の強さ
uniform vec3 uGemColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vWorld;
varying vec3 vNormalW;
varying float vDepth;
const float TAU = 6.28318530718;
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 V = normalize(cameraPosition - vWorld);
  // ファセットの平らな法線(画面微分から)
  vec3 flatN = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(flatN, V) < 0.0) flatN = -flatN;
  vec3 N = normalize(mix(normalize(vNormalW), flatN, uOn));
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 90.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  // 色分散: 法線を少しずらして RGB ごとに反射の強さを変える
  vec3 disp;
  disp.r = pow(max(dot(normalize(N + vec3(0.06, 0.0, 0.0)), H), 0.0), 60.0);
  disp.g = pow(max(dot(N, H), 0.0), 60.0);
  disp.b = pow(max(dot(normalize(N - vec3(0.06, 0.0, 0.0)), H), 0.0), 60.0);
  // 面ごとの閃光: 法線を量子化して面の ID とし、時間で明滅させる
  vec3 facetId = floor(flatN * 6.0);
  float tw = hash31(facetId);
  float glint = pow(0.5 + 0.5 * sin(phase * 3.0 + tw * TAU), 24.0) * step(0.55, tw);
  // 内部の色: 深い所ほど濃い
  vec3 body = uGemColor * (0.25 + 0.75 * ndl);
  body = mix(body, uGemColor * 1.6, fres * 0.7);
  vec3 col = body;
  col += uLightColor * spec * 0.55;
  col += disp * vec3(1.0, 0.95, 1.05) * uSparkle * uOn * 0.8;
  col += vec3(1.0) * glint * uSparkle * uOn * 1.4;
  col = mix(col * 0.45 + vec3(0.03), col, uOn);
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
