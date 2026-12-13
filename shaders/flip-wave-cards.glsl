// めくる波(カードを列ごとに返す)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から列と行を求め、遅れ = 列 / 6 × 2.0s、角度 = 進み具合 × 180°。
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の並びでも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.11 instances=28

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 6
uniform float uCols;     // @default 7
uniform float uRows;     // @default 4
uniform float uSpacing;  // @default 0.68
uniform float uStart;    // @default 0.4
uniform float uSpread;   // @default 2
uniform float uDuration; // @default 0.8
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
  float a = smoothstep(uStart + d, uStart + d + uDuration, tt) * (1.0 - smoothstep(uReset, uReset + 0.9, tt));
  vec3 p = position;
  vec3 center;
  center = vec3(x, 0.55 + row * 0.82, 0.0);
  float ang = 3.14159265 * a;
  p = vec3(p.x * 2.4, p.y * 3.0 * cos(ang), p.y * 3.0 * sin(ang));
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
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(1.0, 0.69, 0.34), clamp(vAmount, 0.0, 1.0));
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl) + vec3(1.0, 0.69, 0.34) * 0.25 * vAmount, 1.0);
}
