// 立ちのぼる煙
// 板(PlaneGeometry)のフラグメントで煙の塊 24 個を描く。各塊は年齢 age = fract(t / 8 + seed) を持ち、
// 年齢とともに下から上へ上がり、半径が広がり、濃さが薄れる。seed を 1/24 ずつずらすので、
// いつ見ても下から上まで塊が並び、8 秒で頭と尻の絵が一致する。
// Three.js の ShaderMaterial 用。position・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec2 vLocal;   // 板の座標(x: -0.8..0.8 / y: -1.1..1.1)
varying float vDepth;

void main() {
  vLocal = position.xy;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;      // 秒
uniform float uLoop;      // ループ秒数(8)
uniform float uAnimate;   // 比較用: 1 = 年齢が進む / 0 = 年齢を固定分布にして静止
uniform float uDensity;   // 塊 1 個の濃さ(0.55)
uniform float uSway;      // 上がるほど横へ流れる量(0.08)
uniform vec3 uBaseColor;  // 煙の色
uniform vec3 uEmberColor; // 根元で受ける火の色
uniform vec3 uLightDir;   // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vLocal;
varying float vDepth;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// 値ノイズ(格子の 4 隅の乱数を滑らかに補間)
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.875;
}

void main() {
  vec2 p = vLocal;
  vec2 light2 = normalize(uLightDir.xy + vec2(0.001, 0.0)); // 板の面での光の向き(陰影用)

  float transmittance = 1.0;  // 残りの透け具合。塊を重ねるたびに掛けていく
  float weightSum = 0.0;
  float shadeSum = 0.0;       // 光の当たる側ほど明るくする陰影の加重平均
  float warmSum = 0.0;        // 根元ほど火の色を受ける

  for (int i = 0; i < 24; i++) {
    float fi = float(i);
    float seed = fi / 24.0;
    float h1 = hash11(fi * 7.13 + 1.7);
    float h2 = hash11(fi * 3.71 + 9.2);

    // 年齢: 0 で生まれ、1 で消える。off(uAnimate = 0)では seed の固定分布のまま静止する
    float age = fract(seed + uAnimate * uTime / uLoop);

    // 中心: 下(-0.95)から上(1.00)へ上がり、上がるほど横へ揺れて流れる
    vec2 center = vec2(
      (h1 - 0.5) * 0.24 + sin(age * 6.2831853 + seed * 6.2831853) * uSway * age,
      mix(-0.95, 1.0, age)
    );
    float radius = mix(0.09, 0.34, age) * (0.8 + 0.4 * h2); // 広がりながら上がる

    vec2 q = (p - center) / radius;
    float d = length(q);
    if (d > 1.35) continue;

    // 縁をノイズで崩す。ノイズを年齢で下へ流すと、塊の中で渦巻くように見える
    float n = fbm(q * 2.2 + seed * 37.0 + vec2(0.0, -age * 1.5));
    float fall = 1.0 - smoothstep(0.15, 1.0, d + (n - 0.5) * 0.55);

    // 出入り: 生まれてすぐ濃くなり、上半分でゆっくり薄れる
    float envelope = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.55, 1.0, age));
    float a = clamp(fall * envelope * uDensity * (0.7 + 0.6 * h2), 0.0, 0.85);
    if (a < 0.001) continue;

    transmittance *= 1.0 - a;
    weightSum += a;
    shadeSum += a * clamp(0.5 + 0.6 * dot(q, light2), 0.0, 1.0);
    float warm = 1.0 - age;
    warmSum += a * warm * warm * warm;
  }

  float alpha = 1.0 - transmittance;
  if (alpha < 0.003) discard;
  float shade = shadeSum / max(weightSum, 1e-4);
  float warm = warmSum / max(weightSum, 1e-4);

  vec3 ambient = mix(uGroundColor, uSkyColor, 0.65);
  vec3 col = uBaseColor * (ambient + uLightColor * (0.25 + 0.55 * shade)) / 3.14159265;
  col = mix(col, uEmberColor * (0.35 + 0.65 * shade), warm * 0.5);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
