// 波打つバーの列を頂点シェーダーで再現する(GLSL)
// バーの原点の x から位相 θ = 2π·uTime/uLoop − (x/uSpacing)·uPhaseStep を求め、
// 高さ h = uBaseHeight + uAmplitude·sin(θ) だけ y を伸ばす。位相差が位置に比例するので、
// 山が列に沿って進んで見える。uPhaseStep = 0 なら全本そろって動く。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・modelViewMatrix・
// projectionMatrix は Three.js が渡す。バーは高さ 1・底 y=0 の形を前提にする。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 4
uniform float uPhaseStep;     // @default 0.628319
uniform float uSpacing;       // @default 0.32
uniform float uBaseHeight;    // @default 1.1
uniform float uAmplitude;     // @default 0.75

varying vec3 vNormalW;
varying float vHeight01;      // 高さの 0..1(色の濃淡に使う)

void main() {
  float originX = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x;
  float theta = 6.2831853 * uTime / uLoop - (originX / uSpacing) * uPhaseStep;
  float h = uBaseHeight + uAmplitude * sin(theta);

  vec3 pos = position;
  pos.y *= h;
  vHeight01 = clamp((h - (uBaseHeight - uAmplitude)) / (2.0 * uAmplitude), 0.0, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vHeight01;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  // 低いバーは石色、高いバーほど青緑に寄せて、波の形を読めるようにする
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(0.25, 0.85, 0.78), vHeight01);
  vec3 col = base * (0.2 + 0.8 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
