// 振り子の波を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 1 個の球を N 個インスタンス描画し、gl_InstanceID から何本目かを知って、時間だけで重りの位置を決める。
// CPU で毎フレーム行列を書き換えなくてよいので、数百〜数千本の群にも使える。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.09 instances=12

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 12
uniform float uBaseCycles;    // @default 14
uniform float uCount;         // @default 12
uniform float uSpacing;       // @default 0.3
uniform float uLongest;       // @default 1.6
uniform float uAmplitude;     // @default 0.38
uniform float uBarY;          // @default 2.3

varying vec3 vNormalW;
varying float vIndex;

void main() {
  float i = float(gl_InstanceID);
  float k = uBaseCycles + i;                          // T 秒で振れる回数
  float len = uLongest * pow(uBaseCycles / k, 2.0);   // 周期 ∝ √長さ なので 長さ ∝ 1 / k²
  float angle = uAmplitude * cos(6.2831853 * k / uLoop * uTime);
  vec3 pivot = vec3((i - (uCount - 1.0) * 0.5) * uSpacing, uBarY, 0.0);
  vec3 bob = pivot + vec3(0.0, -cos(angle), sin(angle)) * len;

  vNormalW = normal;
  vIndex = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(bob + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vIndex;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.25, 0.85, 0.78), vec3(0.89, 0.87, 0.84), vIndex);   // 何本目かで色を変える
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
