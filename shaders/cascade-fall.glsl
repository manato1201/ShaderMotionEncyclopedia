// 順に落ちていくを頂点シェーダーで再現する(GLSL)
// 箱の中心の x 座標を列の位置(0..1)に直し、開始時刻 = 0.6 + 位置 × 1.44 秒(= 番号 × 0.18 秒)だけ遅らせる。
// 落下は ease-in quad で 0.7 秒、高さ 1.6。3.8 秒からは位置 × 0.96 秒の遅れで 0.8 秒かけて戻る。ループ 6 秒。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uFallHeight;    // @default 1.6
uniform float uXMin;          // @default -2.48
uniform float uXMax;          // @default 2.48

varying vec3 vNormalW;
varying float vPlace;

float easeInQuad(float u) { return u * u; }
float easeInOutCubic(float u) {
  return u < 0.5 ? 4.0 * u * u * u : 1.0 - pow(-2.0 * u + 2.0, 3.0) / 2.0;
}

// 落ち具合(0 = 上、1 = 着地)。place は列の位置 0..1(左端が 0)
float cascadeAmount(float place, float t) {
  float x = mod(t, uLoop);
  float fall = easeInQuad(clamp((x - 0.6 - place * 1.44) / 0.7, 0.0, 1.0));
  float rise = easeInOutCubic(clamp((x - 3.8 - place * 0.96) / 0.8, 0.0, 1.0));
  return fall * (1.0 - rise);
}

void main() {
  vec3 center = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float place = clamp((center.x - uXMin) / (uXMax - uXMin), 0.0, 1.0);
  vPlace = place;
  vec4 world = modelMatrix * vec4(position, 1.0);
  world.y += uFallHeight * (1.0 - cascadeAmount(place, uTime));
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vPlace;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  // 先頭(左端)だけ差し色にして、連鎖の始まりを示す
  vec3 base = mix(vec3(1.0, 0.69, 0.34), vec3(0.89, 0.87, 0.84), step(0.06, vPlace));
  vec3 col = base * (0.18 + 0.82 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
