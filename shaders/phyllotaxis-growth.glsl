// 葉序のらせんを頂点シェーダーで並べる(GLSL / インスタンス描画)
// i 番目の粒(gl_InstanceID)を角度 i·φ、半径 c·√(N − i) に置く。N は時間で増える個数なので、粒は中心で生まれて外へ押し出される。
// φ = 黄金角 ≈ 137.5° にすると、どの N でも粒がむらなく詰まる。CPU で行列を書き換えずに数千粒でも動かせる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// ここでは見やすいように、円盤を正面(XY 平面)に向けて立てている。
// @harness geometry=sphere radius=0.045 instances=220

//== vertex ==
uniform float uTime;      // 秒
uniform float uLoop;      // @default 8
uniform float uMax;       // @default 220
uniform float uMinCount;  // @default 80
uniform float uGrowTime;  // @default 5.6
uniform float uSpacing;   // @default 0.07
uniform float uAngle;     // @default 2.3999632
uniform vec3 uCenter;     // @default 0,0.9,0

varying vec3 vNormalW;
varying float vRank;

void main() {
  float t = mod(uTime, uLoop);
  float u = clamp(t / uGrowTime, 0.0, 1.0);
  float count = mix(uMinCount, uMax, 0.5 - 0.5 * cos(3.14159265 * u));   // ゆっくり始まりゆっくり終わる
  float i = float(gl_InstanceID);
  float m = count - i;                                        // 中心から数えた順位
  float scale = m <= 0.0 ? 0.0 : min(1.0, m) * (0.6 + 0.4 * min(1.0, m / 60.0));
  float r = uSpacing * sqrt(max(m, 0.0));
  float a = i * uAngle;
  vec3 p = uCenter + vec3(r * cos(a), r * sin(a), 0.0);

  vNormalW = normal;
  vRank = m;
  gl_Position = projectionMatrix * viewMatrix * vec4(p + position * scale, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vRank;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.6, 0.7));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.25, 0.85, 0.78), vec3(0.89, 0.87, 0.84), clamp(vRank / 80.0, 0.0, 1.0));  // 新しい粒ほど青緑
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
