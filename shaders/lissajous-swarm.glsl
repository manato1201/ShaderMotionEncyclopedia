// リサージュの群れを頂点シェーダーで飛ばす(GLSL / インスタンス描画)
// gl_InstanceID から固定のハッシュで周波数の組(整数)と位相を選び、x・y・z を別々の sin で動かす。
// 周波数がループ 1 周あたりの整数回なので、uLoop 秒でぴったり元に戻る。シミュレーションも前のフレームの状態も要らない。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.05 instances=24

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 12
uniform float uSeed;     // @default 11
uniform vec3 uCenter;    // @default 0,0.9,0
uniform vec3 uAmp;       // @default 0.9,0.5,2.4

varying vec3 vNormalW;
varying float vHue;

float hash(float i, float s) {
  return fract(sin(i * 91.3458 + s * 47.853) * 43758.5453);
}

void main() {
  float id = float(gl_InstanceID);
  // 周波数の組: x ∈ {1,2,3}・y ∈ {2,3,4}・z ∈ {1,2}
  vec3 f = vec3(1.0 + floor(hash(id, uSeed) * 3.0),
                2.0 + floor(hash(id, uSeed + 1.0) * 3.0),
                1.0 + floor(hash(id, uSeed + 2.0) * 2.0));
  vec3 ph = 6.2831853 * vec3(hash(id, uSeed + 3.0), hash(id, uSeed + 4.0), hash(id, uSeed + 5.0));
  float w = 6.2831853 / uLoop;
  vec3 p = uCenter + uAmp * sin(f * w * uTime + ph);

  vNormalW = normal;
  vHue = hash(id, uSeed + 6.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vHue;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.6, 0.55, 1.0), step(0.8, vHue));   // 2 割を差し色に
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
