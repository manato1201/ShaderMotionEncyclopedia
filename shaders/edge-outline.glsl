// 輪郭線(深度と法線の差で線を引く)
// 先に描いた 3 枚の絵を使う画面効果: tColor(色)・tDepth(深度)・tNormal(視点空間の法線を 0..1 に詰めたもの)。
// 各画素で上下左右の隣と比べ、① 深度が大きく違う(物の外形・前後の重なり)② 法線の向きが大きく違う(面の折れ目)
// のどちらかなら線にする。深度は距離に比例しないので、近い面と遠い面で同じ基準になるよう、直線の距離に直してから比で比べる。
// Three.js の ShaderMaterial 用(画面いっぱいの板・または舞台に置いた板に貼る)。uv・modelViewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tColor;          // 色
uniform sampler2D tDepth;          // 深度(0..1、透視の非線形な値)
uniform sampler2D tNormal;         // 視点空間の法線 × 0.5 + 0.5
uniform vec2 uTexel;               // 1 画素の大きさ(1 / 幅, 1 / 高さ)
uniform float uNear;               // 描いたカメラの near / far(深度を距離に直す)
uniform float uFar;
uniform float uLineWidth;          // 隣を見る距離(画素)= 線の太さ
uniform float uDepthThreshold;     // 深度の差の比がこれを超えたら線
uniform float uNormalThreshold;    // 法線の差(1 − cos)がこれを超えたら線
uniform float uOutlineOn;          // 比較用: 0 = 線なし
uniform vec3 uInkColor;

varying vec2 vUv;

// 透視の深度(0..1)→ カメラからの距離
float viewDistance(float d) {
  float z = d * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}

float depthAt(vec2 uv) { return viewDistance(texture2D(tDepth, uv).r); }
vec3 normalAt(vec2 uv) { return normalize(texture2D(tNormal, uv).rgb * 2.0 - 1.0); }

void main() {
  vec3 col = texture2D(tColor, vUv).rgb;
  vec2 o = uTexel * uLineWidth;
  float dc = depthAt(vUv);
  vec3 nc = normalAt(vUv);

  float dEdge = 0.0;
  float nEdge = 0.0;
  vec2 offs[4];
  offs[0] = vec2(o.x, 0.0);
  offs[1] = vec2(-o.x, 0.0);
  offs[2] = vec2(0.0, o.y);
  offs[3] = vec2(0.0, -o.y);
  for (int i = 0; i < 4; i++) {
    vec2 uv = vUv + offs[i];
    dEdge = max(dEdge, abs(depthAt(uv) - dc) / dc);   // 比で比べる(遠くの面でも同じ基準)
    nEdge = max(nEdge, 1.0 - dot(nc, normalAt(uv)));   // 向きの違い(0 = 同じ向き)
  }
  float edge = max(
    smoothstep(uDepthThreshold, uDepthThreshold * 1.6, dEdge),
    smoothstep(uNormalThreshold, uNormalThreshold * 1.4, nEdge)
  );
  col = mix(col, uInkColor, edge * uOutlineOn);
  gl_FragColor = vec4(col, 1.0);
}
