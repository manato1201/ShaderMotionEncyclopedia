// 二重らせんの並び(位相で回す)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から列と行を求め、角度 = 段 / 23 × 720° + 時刻 / 8s × 360°。
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の並びでも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.13 instances=48

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 8
uniform float uCols;     // @default 24
uniform float uRows;     // @default 2
uniform float uSpacing;  // @default 0.16
uniform float uStart;    // @default 0.4
uniform float uSpread;   // @default 2.3
uniform float uDuration; // @default 0.9
uniform float uReset;    // @default 4.7

varying vec3 vNormalW;
varying float vAmount;

void main() {
  float index = float(gl_InstanceID);
  float col = mod(index, uCols);
  float row = floor(index / uCols);
  float x = (col - (uCols - 1.0) * 0.5) * uSpacing;
  float z = (row - (uRows - 1.0) * 0.5) * uSpacing;
  float delay01 = col / (uCols - 1.0);
  float d = delay01 * uSpread;
  float tt = mod(uTime, uLoop);
  float a = fract(uTime / uLoop);
  vec3 p = position;
  vec3 center;
  float ang = (col / (uCols - 1.0)) * 12.5663706 + row * 3.14159265 + (uTime / uLoop) * 6.2831853;
  center = vec3(cos(ang) * 0.85, 0.35 + col * 0.11, sin(ang) * 0.85);
  vNormalW = normal;
  vAmount = a;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + p, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vAmount;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(0.25, 0.85, 0.78), clamp(vAmount, 0.0, 1.0));
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl) + vec3(0.25, 0.85, 0.78) * 0.25 * vAmount, 1.0);
}
