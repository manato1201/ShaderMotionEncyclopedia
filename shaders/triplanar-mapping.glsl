// トライプラナー(3 方向から投影して混ぜる)
// UV を使わず、ワールドの位置を YZ・XZ・XY の 3 枚の平面に投影して同じ模様を 3 回引き、
// 法線の向き(|N| の各成分を uSharp 乗して合計 1 にした重み)で混ぜる。継ぎ目も伸びもない。
// 模様はテクスチャの代わりに 2D の手続き的な岩肌(値ノイズの fBm+割れ目)にしてある。画像のテクスチャでも同じ形で使える。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uScale;        // 模様の細かさ(1 単位あたり)
uniform float uSharp;        // 混ぜ方の鋭さ(重み = |N|^uSharp)
uniform float uShowWeights;  // 重みを色で見せる(R = X 向き・G = Y 向き・B = Z 向き)
uniform float uTriplanar;    // 比較用: 0 = UV で貼る / 1 = 3 方向の投影
uniform vec3 uRockDark;
uniform vec3 uRockLight;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = p * 2.07 + 11.3;
    a *= 0.5;
  }
  return v / 0.96875;
}

// 2D の岩肌: fBm の濃淡に、ノイズの等高線で作った細い割れ目を重ねる
vec3 rock(vec2 p) {
  float n = fbm(p);
  float crack = 1.0 - smoothstep(0.0, 0.045, abs(vnoise(p * 1.7 + 4.0) - 0.5));
  vec3 c = mix(uRockDark, uRockLight, smoothstep(0.25, 0.8, n));
  return c * (1.0 - 0.6 * crack);
}

void main() {
  vec3 N = normalize(vNormalW);

  // 3 方向の重み: |N| の各成分を uSharp 乗し、合計を 1 にする
  vec3 w = pow(abs(N), vec3(max(uSharp, 1.0)));
  w /= (w.x + w.y + w.z);
  vec3 p = vPosW * uScale;
  vec3 tri = rock(p.zy) * w.x + rock(p.xz) * w.y + rock(p.xy) * w.z;
  // 比較用: UV で貼る(箱ごとに 0..1 なので、大きさの違う箱で模様が伸び、面の境で切れる)
  vec3 flat2 = rock(vUv * 2.0);
  vec3 albedo = mix(flat2, tri, uTriplanar);
  albedo = mix(albedo, w * 0.8 + 0.05, uShowWeights * uTriplanar);

  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 24.0) * 0.06 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
