// 質点とばねの布(波が伝わる)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 質点の奥行きは、行ごとに位相が遅れる波 z = A·(行の割合)·sin(kx − ωt − 遅れ·行)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.045 instances=63

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 6
uniform float uCount; // @default 63
uniform float uSpacing; // @default 0.22
uniform float uAmp; // @default 0.16
uniform float uLag; // @default 0.55

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float col = mod(i, 9.0);
  float row = floor(i / 9.0);
  float x = (col - 4.0) * uSpacing;
  float depth = row / 6.0;
  float w = 6.2831853 * 3.0 / uLoop;
  float z = uAmp * depth * sin(1.8 * x - uLag * row - w * t);
  float sag = 0.05 * depth * (1.0 - pow(x / (4.0 * uSpacing), 2.0));
  return vec3(x, 2.3 - row * uSpacing - sag, z);
}

void main() {
  float i = float(gl_InstanceID);
  vec3 center = centerOf(i, uTime);
  vNormalW = normal;
  vFrac = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFrac;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.25, 0.85, 0.78), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
