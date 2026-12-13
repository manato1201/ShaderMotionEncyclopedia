// 積み木の崩れを頂点シェーダーで動かす(GLSL / インスタンス描画)
// 1 個の球を 6 個インスタンス描画し、gl_InstanceID から何番目かを知って姿勢を決める。
// デモと同じ姿勢式を簡略化したもの: 上から順に倒れ始め、開始姿勢から終了姿勢へ補間する。
// 4.6-6.0 秒は逆再生で積み直す。画面に収めるため全体を 0.55 倍して置く。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.2 instances=6

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uCount;         // @default 6
uniform float uFallGap;       // @default 0.28
uniform float uFallDuration;  // @default 1

varying vec3 vNormalW;
varying float vIndex;
varying float vProgress;

// 積んだときの x のずれ(下から順)
float startX(float i) {
  if (i < 0.5) return 0.0;
  if (i < 1.5) return 0.04;
  if (i < 2.5) return -0.03;
  if (i < 3.5) return 0.05;
  if (i < 4.5) return -0.04;
  return 0.03;
}

// 倒れた後の x(下から順)。上の物ほど遠くへ散らばる
float endX(float i) {
  if (i < 0.5) return 0.55;
  if (i < 1.5) return 1.0;
  if (i < 2.5) return 1.45;
  if (i < 3.5) return 1.9;
  if (i < 4.5) return 2.35;
  return 2.8;
}

// 倒れた後の回転(度、下から順)
float endRotDeg(float i) {
  if (i < 0.5) return -82.0;
  if (i < 1.5) return -96.0;
  if (i < 2.5) return -86.0;
  if (i < 3.5) return -100.0;
  if (i < 4.5) return -90.0;
  return -94.0;
}

void main() {
  float i = float(gl_InstanceID);
  float x = mod(uTime, uLoop);
  float te = x <= 4.6 ? x : 4.6 - (x - 4.6) * (4.6 / 1.4);   // 4.6-6.0 秒は逆再生
  float fallStart = 1.8 + (uCount - 1.0 - i) * uFallGap;      // 上から順に倒れる
  float u = smoothstep(fallStart, fallStart + uFallDuration, te);

  float startY = 0.18 + i * 0.36;
  float endRot = radians(endRotDeg(i));
  float endY = (abs(sin(endRot)) * 0.72 + abs(cos(endRot)) * 0.36) * 0.5;
  float lift = 0.05 + 0.02 * (uCount - 1.0 - i);
  vec2 pose = vec2(
    mix(startX(i), endX(i), u),
    mix(startY, endY, u) + sin(3.14159265 * u) * lift);
  float rotZ = endRot * u;

  // 回転は頂点の位置と法線に反映する
  float c = cos(rotZ);
  float s = sin(rotZ);
  vec3 rotated = vec3(c * position.x - s * position.y, s * position.x + c * position.y, position.z);
  vec3 center = vec3((pose.x - 0.9) * 0.55, pose.y * 0.55 + 0.1, 0.0);

  vNormalW = vec3(c * normal.x - s * normal.y, s * normal.x + c * normal.y, normal.z);
  vIndex = i / max(uCount - 1.0, 1.0);
  vProgress = u;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + rotated * 0.55, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vIndex;
varying float vProgress;

// 積み木ごとの色(下から順)
vec3 blockColor(float v) {
  if (v < 0.1) return vec3(0.25, 0.85, 0.78);
  if (v < 0.3) return vec3(1.0, 0.69, 0.34);
  if (v < 0.5) return vec3(1.0, 0.44, 0.38);
  if (v < 0.7) return vec3(0.60, 0.55, 1.0);
  if (v < 0.9) return vec3(0.89, 0.87, 0.84);
  return vec3(0.55, 0.58, 0.61);
}

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = blockColor(vIndex) * (1.0 - vProgress * 0.25);   // 倒れた物は少し暗く
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
