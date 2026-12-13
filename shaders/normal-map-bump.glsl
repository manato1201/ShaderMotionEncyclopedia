// 法線マップ(凹凸の見せかけ)
// 平らな板の上で、高さの模様 h = sin(2πx)·sin(2πy) の勾配から法線を傾ける。
// 形は平らなまま、陰影だけが凹凸らしくなる。接線は板の向き(X・Y)から作る模式計算。
// uOn=0 では法線を傾けず、平らな面になる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。uOn で比較の off / on を切り替える。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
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
uniform float uBumpStrength; // 凹凸の強さ
uniform float uBumpScale;    // 模様の細かさ(1 辺の周期数)

varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = normalize(uLightDir);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec2 p = vUv * uBumpScale;
  float tau = 6.2831853;
  // 高さ h = sin(tau p.x) * sin(tau p.y) の勾配
  vec2 grad = vec2(cos(tau * p.x) * sin(tau * p.y),
                   sin(tau * p.x) * cos(tau * p.y)) * tau;
  vec3 tangentW = normalize(vec3(1.0, 0.0, 0.0) - N * N.x);
  vec3 bitangentW = normalize(cross(N, tangentW));
  vec3 bumped = normalize(N - (tangentW * grad.x + bitangentW * grad.y) * uBumpStrength * 0.05);
  vec3 Ns = mix(N, bumped, uOn);
  float diff = max(dot(Ns, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(Ns, H), 0.0), 48.0) * 0.35 * smoothstep(-0.1, 0.1, dot(Ns, L));
  vec3 col = uBaseColor * (ambient * 2.0 + uLightColor * diff) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
