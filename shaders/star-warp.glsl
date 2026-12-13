// 星のワープ(放射状に流れる星)
// 板の上に星を 72 個置く。各星は角度と位相の種を持ち、位相は時間で進んで fract で循環する。
// 半径は位相の 1.6 乗で外へ加速し、星は「頭から中心方向へ速度 × 露出時間だけ戻った点」までの
// 線分(筋)として描く。uWarp = 0 では位相が進まず筋の長さも 0 になり、止まった点になる。
// 1 ループ(6 秒)で 2 周するので、頭と尻の絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 view = viewMatrix * modelMatrix * vec4(position, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;       // ループ内の時刻(秒)
uniform float uWarp;       // 比較用: 1 = 流れる / 0 = 止まった星
uniform float uLoop;       // ループ秒数
uniform float uCycles;     // 1 ループで星が何周するか(整数で頭尾一致)
uniform float uExposure;   // 筋の長さ = 速度 × この秒数
uniform float uStarSize;   // 星の太さの基準
uniform float uGlow;       // 星の明るさ(1 を超えるとブルームで光る)
uniform float uAspect;     // 板の縦横比(幅 / 高さ)
uniform vec3 uStarColor;
uniform vec3 uLightDir;    // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.2831853;
const float R_MIN = 0.04;  // 星が生まれる半径
const float R_MAX = 1.85;  // 星が消える半径(板の角 1.90 の少し内)

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

// 点 p と線分 a-b の距離と、線分上の位置(0 = 尾 / 1 = 頭)
vec2 segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return vec2(length(pa - ba * h), h);
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p.x *= uAspect;                       // 距離が方向で歪まないように x を伸ばす

  // 背景: 上下のグラデーションと中心の淡い光、光の向きによる弱い照り返し
  vec3 col = mix(uGroundColor * 0.6, uSkyColor * 0.30, vUv.y);
  col += uStarColor * 0.05 * exp(-dot(p, p) * 2.5) * (0.4 + 0.6 * uWarp);
  float sheen = max(dot(normalize(vec3(p, 1.5)), uLightDir), 0.0);
  col += uLightColor * 0.01 * sheen;

  for (int i = 0; i < 72; i++) {
    float fi = float(i);
    float h1 = hash11(fi * 3.0 + 1.0);  // 角度の種
    float h2 = hash11(fi * 3.0 + 2.0);  // 位相の種
    float h3 = hash11(fi * 3.0 + 3.0);  // 大きさと色の種

    vec2 dir = vec2(cos(h1 * TAU), sin(h1 * TAU));
    float phase = fract(h2 + uWarp * uCycles * uTime / uLoop);
    float r = mix(R_MIN, R_MAX, pow(phase, 1.6));            // 外へ加速する
    float vel = (R_MAX - R_MIN) * 1.6 * pow(phase, 0.6) * (uCycles / uLoop);
    float streak = uWarp * uExposure * vel;                  // 筋の長さは速度に比例
    vec2 head = dir * r;
    vec2 tail = dir * max(r - streak, 0.0);                  // 尾は中心方向へ戻る

    vec2 sd = segDist(p, tail, head);
    float w = uStarSize * mix(0.55, 1.9, phase) * (0.7 + 0.7 * h3);
    float d = sd.x / w;
    float intensity = exp(-2.4 * d * d);
    float taper = mix(1.0, mix(0.2, 1.0, sd.y), uWarp);      // 尾ほど薄く
    float fade = smoothstep(0.0, 0.08, phase) * (1.0 - smoothstep(0.85, 1.0, phase));
    vec3 tint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.9, 0.75), h3);
    col += uStarColor * tint * intensity * taper * fade
         * mix(0.45, 1.6, phase) * uGlow;
  }

  // 板の縁を少し落として枠になじませる
  vec2 e = abs(vUv * 2.0 - 1.0);
  float edge = (1.0 - smoothstep(0.92, 1.0, e.x)) * (1.0 - smoothstep(0.90, 1.0, e.y));
  col *= mix(0.3, 1.0, edge);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
