// 大きさの勾配を頂点シェーダーで再現する(GLSL)
// 見かけの大きさはおよそ「実寸 ÷ 距離」。箱の中心までの距離から倍率 pow(距離 ÷ 基準距離, 強さ) を求めて頂点に掛けると、
// 強さ 0 では実寸が同じまま遠い箱ほど小さく見え、強さ 1 では実寸が距離に比例して画面上の大きさがそろう。
// ここでは強さを uTime で 0 → 1 → 0 と往復させ、勾配の強弱そのものを見せる。箱の原点は底の中心を前提にする。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・modelViewMatrix・projectionMatrix・normalMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;              // 秒
uniform float uLoop;              // @default 6
uniform vec3 uCameraPos;          // @default 2.2,1.7,4.2
uniform float uReferenceDistance; // @default 8.47

varying vec3 vNormalW;
varying float vDepth;

// 強さ 0 → 1 → 0(ループの頭と尻で 0 に戻る)
float strength(float t) {
  float x = mod(t, uLoop) / uLoop;
  return 0.5 - 0.5 * cos(6.2831853 * x);
}

void main() {
  vec3 center = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float dist = length(uCameraPos - center);
  float factor = pow(max(dist, 1e-4) / uReferenceDistance, strength(uTime));

  vec4 viewPos = modelViewMatrix * vec4(position * factor, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vDepth = -viewPos.z;
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
  col = mix(col, vec3(0.06, 0.07, 0.08), clamp(vDepth / 30.0, 0.0, 1.0));   // 遠いほど暗く
  gl_FragColor = vec4(col, 1.0);
}
