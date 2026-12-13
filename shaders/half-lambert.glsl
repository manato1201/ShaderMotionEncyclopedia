// ハーフランバート
// 拡散の明るさを max(N·L, 0) の代わりに (N·L×0.5+0.5)² で計算する。
// N·L が -1..1 の範囲を 0..1 に写してから 2 乗するので、境目(N·L=0)でも 0.25 残り、
// 影の側へ明るさが滑らかに回り込む。uOn=0 で通常の拡散に戻る。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。uOn で比較の off / on を切り替える。

//== vertex ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  mat3 m = mat3(modelMatrix);
  // 余因子行列(= det × 逆転置)で法線を移す。非一様スケールでも向きが正しい
  vNormalW = normalize(cross(m[1], m[2]) * normal.x + cross(m[2], m[0]) * normal.y + cross(m[0], m[1]) * normal.z);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uOn;           // 比較用: 1 = この技法を使う / 0 = 使わない
uniform vec3 uBaseColor;
uniform vec3 uLightDir;      // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(uLightDir);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float ndl = dot(N, L);
  float diffOff = max(ndl, 0.0);
  float wrap = ndl * 0.5 + 0.5;
  float diffOn = wrap * wrap;
  float diff = mix(diffOff, diffOn, uOn);
  vec3 col = uBaseColor * (ambient + uLightColor * diff) / 3.14159265;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
