// クロスハッチング
// 法線と光から明るさを求め、明るさの段階に応じて画面座標の斜線を
// 1 方向(45°)・2 方向(−45° を追加)・3 方向(横線を追加)と重ねる。
// uOn = 0 ではなめらかな陰影。光の向きはデモ側で整数周期に動かすのでループが一致する。
// Three.js の ShaderMaterial 用。position・normal・uv と行列は Three.js が渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec4 vClip;

void main() {
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 clip = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  vClip = clip;
  gl_Position = clip;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 斜線陰影 / 0 = なめらかな陰影(比較用)
uniform float uLineFreq;     // 線の細かさ(90)
uniform vec3 uTint;          // 物の色(off のとき使う)
uniform vec3 uPaper;         // 紙の色
uniform vec3 uInk;           // インクの色
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec4 vClip;

// 座標 s の縞。境目近くで線を細くするため、太さ w を受け取る
float stripe(float s, float w) {
  float f = abs(fract(s) - 0.5) * 2.0;      // 0 = 線の中心
  return 1.0 - smoothstep(w * 0.7, w, f);
}

void main() {
  vec3 N = normalize(vNormalW);
  float lum = clamp(dot(N, uLightDir) * 0.5 + 0.5, 0.0, 1.0);
  lum = pow(lum, 1.3);

  // なめらかな陰影(off)
  vec3 smoothCol = uTint * (0.25 + 0.95 * lum);

  // 斜線陰影(on): 画面座標で線を引く
  vec2 sp = (vClip.xy / vClip.w) * vec2(1.6, 1.0) * uLineFreq;
  float ink = 0.0;
  // 段階 1: 45° の斜線(明るさ 0.75 未満)
  float w1 = clamp((0.75 - lum) * 2.2, 0.0, 0.55);
  ink = max(ink, stripe((sp.x + sp.y) * 0.7071, w1));
  // 段階 2: −45° の斜線を追加(0.5 未満)
  float w2 = clamp((0.50 - lum) * 2.2, 0.0, 0.55);
  ink = max(ink, stripe((sp.x - sp.y) * 0.7071, w2));
  // 段階 3: 横線を追加(0.3 未満)
  float w3 = clamp((0.30 - lum) * 2.4, 0.0, 0.6);
  ink = max(ink, stripe(sp.y, w3));
  // 輪郭: 視線と法線が直交する縁をインクで締める
  ink = max(ink, smoothstep(0.28, 0.05, abs(N.z)) * 0.8);

  vec3 hatchCol = mix(uPaper, uInk, clamp(ink, 0.0, 1.0));
  gl_FragColor = vec4(mix(smoothCol, hatchCol, uOn), 1.0);
}
