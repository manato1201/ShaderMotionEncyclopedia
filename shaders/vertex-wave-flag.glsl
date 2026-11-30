// 頂点の波(旗のはためき)
// 頂点シェーダーで板の点を前後(z)に動かす。旗竿からの距離 u(0..1)で波の位相を遅らせ、振れ幅も u とともに大きくする。
// 根元(u = 0)は動かないので竿に留まり、波は根元から先端へ伝わっていく。法線は近くの 2 点も同じ式で動かして作り直す。
// 波の速さはループ秒数 uLoop で 2 周にそろえ、頭と尻の絵が一致するようにしてある。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 板は x = 0..uSize.x(竿の側が 0)、y = −uSize.y/2..uSize.y/2 の形で作る。

//== vertex ==
uniform float uTime;      // 秒
uniform float uLoop;      // ループ秒数(この秒数で波が 2 周する)
uniform float uAmp;       // 先端の振れ幅
uniform float uWaves;     // 旗の長さに乗る波の数
uniform float uFlutter;   // 先端の細かいはためき
uniform float uWaveOn;    // 比較用: 0 = 止まった板
uniform vec2 uSize;       // 旗の幅と高さ

varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;

// 旗の上の点(u, v)の前後のずれ。u = 竿からの距離 0..1、v = 高さ 0..1
float wave(vec2 uv) {
  float t = uTime / uLoop * 2.0;                        // ループで 2 周
  float phase = TAU * (uv.x * uWaves - t) + uv.y * 0.9; // 竿から遠いほど遅れる(上下でも少しずらす)
  float amp = uAmp * pow(uv.x, 1.3);                    // 根元は 0、先端ほど大きく
  float flutter = uFlutter * uv.x * sin(TAU * (uv.x * uWaves * 3.0 - t * 3.0) + uv.y * 5.0);
  return (amp * sin(phase) + flutter) * uWaveOn;
}

void main() {
  vec3 p = position;
  float z0 = wave(uv);
  // 法線: u と v の方向に少しずらした 2 点も同じ式で動かし、2 本の接線の外積で作る
  float e = 0.01;
  float zu = wave(uv + vec2(e, 0.0));
  float zv = wave(uv + vec2(0.0, e));
  vec3 tu = vec3(e * uSize.x, 0.0, zu - z0);
  vec3 tv = vec3(0.0, e * uSize.y, zv - z0);
  vec3 n = normalize(cross(tu, tv));
  p.z += z0;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vUv = uv;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform vec3 uStripeColor;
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

void main() {
  // 柄: 竿の側の縁取り(暗い帯)と、斜めの差し色の帯
  float hem = 1.0 - step(0.06, vUv.x);
  float band = step(abs(vUv.y - vUv.x * 0.55 - 0.22), 0.11);
  vec3 albedo = mix(uBaseColor, uStripeColor, band);
  albedo = mix(albedo, vec3(0.09, 0.1, 0.11), hem);

  // 両面を描く。裏から見たときは法線を反転する
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.12 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
