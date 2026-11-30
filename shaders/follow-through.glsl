// 遅れてついてくる(フォロースルー)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 節の継ぎ目の玉を N 個インスタンス描画し、gl_InstanceID 番目の継ぎ目の位置を、根元から角度を足し合わせて求める。
// 節 k の角度 = 始まり + Σ 変化量 · spring(t − 時刻 − k·遅れ, f_k, ζ_k)。spring は減衰ばねの段階応答(解析解)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.07 instances=6

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6
uniform float uStart;       // @default 40
uniform vec2 uMoveA;        // @default 0.4,-80
uniform vec2 uMoveB;        // @default 3.4,80
uniform float uRodLength;   // @default 1.0
uniform float uLinkLength;  // @default 0.2
uniform float uFreq;        // @default 1.1
uniform float uFreqDrop;    // @default 0.05
uniform float uDampDrop;    // @default 0.13
uniform float uDelay;       // @default 0.06
uniform vec3 uPivot;        // @default 0,0.3,0

varying vec3 vNormalW;
varying float vIndex;

float spring(float t, float freq, float damping) {
  if (t <= 0.0) return 0.0;
  float w = 6.2831853 * freq;
  if (damping >= 0.999) return 1.0 - (1.0 + w * t) * exp(-w * t);
  float wd = w * sqrt(1.0 - damping * damping);
  float e = exp(-damping * w * t);
  return 1.0 - e * (cos(wd * t) + damping * w / wd * sin(wd * t));
}

float response(vec2 move, float t, float f, float z, float lag) {
  return move.y * (spring(t - move.x - lag, f, z) + spring(t + uLoop - move.x - lag, f, z));
}

// 節 k の角度(ラジアン)
float linkAngle(float k, float t) {
  float f = uFreq * (1.0 - uFreqDrop * k);
  float z = 1.0 - uDampDrop * k;
  float lag = k * uDelay;
  return radians(uStart + response(uMoveA, t, f, z, lag) + response(uMoveB, t, f, z, lag));
}

void main() {
  float id = float(gl_InstanceID);
  vec2 p = vec2(0.0);
  for (int k = 0; k < 8; k++) {
    float fk = float(k);
    if (fk > id) break;
    float a = linkAngle(fk, uTime);
    float len = k == 0 ? uRodLength : uLinkLength;
    p += vec2(-sin(a), cos(a)) * len;
  }
  vNormalW = normal;
  vIndex = id / 5.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(uPivot + vec3(p, 0.0) + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vIndex;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.69, 0.34), vIndex);   // 先ほど琥珀色
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
