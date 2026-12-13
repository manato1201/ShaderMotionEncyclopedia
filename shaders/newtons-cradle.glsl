// ニュートンのゆりかごを頂点シェーダーで動かす(GLSL / インスタンス描画)
// 球を5個インスタンス描画し、gl_InstanceID で端かどうかを判定する。周期2秒を4区間に分け、
// 左端は区間0で落ちて区間3で上がり、右端は区間1で上がって区間2で落ちる。中央は静止。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.16 instances=5

//== vertex ==
uniform float uTime;         // 秒
uniform float uAmplitude;    // @default 0.62
uniform float uPeriod;       // @default 2
uniform float uSpacing;      // @default 0.34
uniform float uStringLength; // @default 1.4
uniform float uPivotY;       // @default 1.95

varying vec3 vNormalW;
varying float vSwing;

const float PI = 3.14159265;

// 何番目の球かの振れ角(rad)。正は右へ振れた状態
float cradleAngle(int id, float t) {
  float phase = mod(t, uPeriod);
  float quarter = uPeriod * 0.25;
  float q = min(3.0, floor(phase / quarter));
  float u = (phase - q * quarter) / quarter;
  float rise = sin(PI * 0.5 * u);  // 0 → 1(衝突点で速く、頂点で止まる)
  float fall = cos(PI * 0.5 * u);  // 1 → 0(頂点で止まり、衝突点で速い)
  if (id == 0) {
    if (q < 0.5) return -uAmplitude * fall;
    if (q > 2.5) return -uAmplitude * rise;
    return 0.0;
  }
  if (id == 4) {
    if (q > 0.5 && q < 1.5) return uAmplitude * rise;
    if (q > 1.5 && q < 2.5) return uAmplitude * fall;
    return 0.0;
  }
  return 0.0;  // 中央の3個は静止
}

void main() {
  float i = float(gl_InstanceID);
  float angle = cradleAngle(gl_InstanceID, uTime);
  vec3 pivot = vec3((i - 2.0) * uSpacing, uPivotY, 0.0);
  // 支点からひもの長さだけ下がった位置を、角度の分だけ回す
  vec3 center = pivot + vec3(uStringLength * sin(angle), -uStringLength * cos(angle), 0.0);

  vNormalW = normal;
  vSwing = abs(angle) / uAmplitude;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vSwing;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), vec3(0.0, 0.0, 1.0)), 0.0), 48.0);
  vec3 base = mix(vec3(0.78, 0.81, 0.85), vec3(1.0, 0.69, 0.34), vSwing * 0.45);  // 振れている球ほど暖色へ
  gl_FragColor = vec4(base * (0.18 + 0.82 * ndl) + spec * 0.6, 1.0);
}
