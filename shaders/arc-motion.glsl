// 弧を描く動きを頂点シェーダーで再現する(GLSL)
// 物の x 位置から進み具合 u を求め、円弧の高さぶんだけ y を持ち上げる。
// 弦は A(-1.6, 1.0) から B(1.6, 1.0)、弧の高さは 0.9、半径 R=(1.6²+0.9²)/(2·0.9)=1.87。
// 明るい帯が uTime に合わせて軌跡の上を往復し、主役の位置を示す。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uOn;            // @default 1
uniform float uHalfSpan;      // @default 1.6
uniform float uArcHeight;     // @default 0.9

varying vec3 vNormalW;
varying float vU;
varying float vHead;

// 6 秒ループの進み具合: 止まる → 進む → 止まる → 戻る(割合で書く)
float progress(float t) {
  float x = mod(t, uLoop) / uLoop;
  float go = smoothstep(0.1, 0.5, x);
  float back = smoothstep(0.6, 1.0, x);
  return x < 0.6 ? go : 1.0 - back;
}

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  // x 位置を進み具合 u(0..1)へ写す
  float u = clamp((world.x + uHalfSpan) / (2.0 * uHalfSpan), 0.0, 1.0);
  // 円弧: 半径 R と中心角の半分 θ から、弦の上の高さを求める
  float r = (uHalfSpan * uHalfSpan + uArcHeight * uArcHeight) / (2.0 * uArcHeight);
  float xc = mix(-uHalfSpan, uHalfSpan, u);
  // 円の方程式そのもの: 弦からの高さ = (h - r) + sqrt(r^2 - x^2)
  float lift = (uArcHeight - r) + sqrt(max(r * r - xc * xc, 0.0));
  world.y += lift * uOn;
  vU = u;
  vHead = progress(uTime);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vU;
varying float vHead;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
  // 主役の位置(uHead)に近い所だけ琥珀色に光らせる
  float band = 1.0 - smoothstep(0.0, 0.14, abs(vU - vHead));
  col = mix(col, vec3(1.0, 0.69, 0.34) * 1.8, band);
  gl_FragColor = vec4(col, 1.0);
}
