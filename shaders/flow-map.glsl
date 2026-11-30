// フローマップ(流れの向きの図で模様を運ぶ)
// 流れの向きを色(RG = 向き × 0.5 + 0.5)にした図 tFlow を引き、細かい水面の模様 tDetail をその向きへずらす。
// ずらし続けると模様が伸びて崩れるので、位相を半周ずらした 2 つの層を用意し、
// それぞれ 0 → 1 の位相でずらしては元に戻し、戻る瞬間の層の重みを 0 にして混ぜる(継ぎ目が見えない)。
// 位相の周期 uCycle はループ秒数を割り切る値にすると、ループの頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 水面は XZ 平面に寝かせた板(uv の x = ワールドの x、uv の y = ワールドの −z の向き)。

//== vertex ==
varying vec2 vUv;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform sampler2D tFlow;     // 流れの向き(RG = 向き × 0.5 + 0.5)
uniform sampler2D tDetail;   // 繰り返す水面の模様(R = 高さ、GB = 傾き × 0.5 + 0.5)
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(比較の一方向のスクロールで 1 枚ぶん進む)
uniform float uCycle;        // 位相の周期(秒)
uniform float uStrength;     // 1 周期でずらす量(模様の枚数)
uniform float uTiling;       // 水面に模様を何枚並べるか
uniform float uShowFlow;     // 流れの図を色で見せる
uniform float uFlowOn;       // 比較用: 0 = 一方向にスクロール
uniform vec3 uDeepColor;
uniform vec3 uShallowColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec2 flow = texture2D(tFlow, vUv).rg * 2.0 - 1.0;
  vec2 base = vUv * uTiling;
  vec4 d;
  if (uFlowOn > 0.5) {
    // 2 つの層: 位相 p0 と、半周ずらした p1。ずらす量は位相に比例し、位相が 0 に戻る瞬間の重みは 0
    float p0 = fract(uTime / uCycle);
    float p1 = fract(uTime / uCycle + 0.5);
    float w0 = 1.0 - abs(1.0 - 2.0 * p0);
    vec4 d0 = texture2D(tDetail, base - flow * p0 * uStrength);
    vec4 d1 = texture2D(tDetail, base - flow * p1 * uStrength + 0.5);   // 0.5 ずらして同じ模様が重ならないように
    d = d0 * w0 + d1 * (1.0 - w0);
  } else {
    // 比較用: 流れを見ず、全体を一方向へスクロール(ループで模様 1 枚ぶん)
    d = texture2D(tDetail, base - vec2(uTime / uLoop, 0.0));
  }

  // 模様の傾きから法線を作る(水面は上向き。uv の y はワールドの −z)
  vec2 g = (d.gb * 2.0 - 1.0) * 0.35;
  vec3 N = normalize(vec3(-g.x, 1.0, g.y));
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float spec = pow(max(dot(N, H), 0.0), 120.0) * 1.5;
  vec3 water = mix(uDeepColor, uShallowColor, smoothstep(0.3, 0.8, d.r));
  vec3 col = water * (0.35 + 0.65 * max(dot(N, uLightDir), 0.0)) + uSkyColor * fres * 0.6 + uLightColor * spec;
  col = mix(col, vec3(flow * 0.5 + 0.5, 0.35), uShowFlow);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
