// ばねの連鎖を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 1 個の球を 7 個インスタンス描画し、gl_InstanceID から何番目かを知って変位を決める。
// 変位は 0.42·0.88^i·sin(2π(t/2 - i·0.22/2))。隣へ行くほど遅れて、小さく揺れる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.14 instances=7

//== vertex ==
uniform float uTime;       // 秒
uniform float uCount;      // @default 7
uniform float uSpacing;    // @default 0.55
uniform float uPeriod;     // @default 2
uniform float uAmplitude;  // @default 0.42
uniform float uDelay;      // @default 0.22
uniform float uDecay;      // @default 0.88

varying vec3 vNormalW;
varying float vIndex;
varying float vOffset;

void main() {
  float i = float(gl_InstanceID);
  float offset = uAmplitude * pow(uDecay, i)
    * sin(6.2831853 * (uTime / uPeriod - i * uDelay / uPeriod));
  vec3 center = vec3((i - (uCount - 1.0) * 0.5) * uSpacing, 0.75 + offset, 0.0);

  vNormalW = normal;
  vIndex = i / max(uCount - 1.0, 1.0);
  vOffset = offset / uAmplitude;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vIndex;
varying float vOffset;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.25, 0.85, 0.78), vec3(0.89, 0.87, 0.84), vIndex);
  base = mix(base, vec3(1.0, 0.69, 0.34), max(vOffset, 0.0) * 0.45);   // 上がっている物ほど暖色へ
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
