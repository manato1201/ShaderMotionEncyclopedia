// ウェーブレットノイズ(帯域を限ったタイル)(GLSL / インスタンス描画)
// 波打つ面の芯になる位相の計算を頂点シェーダーで再現する。
// gl_InstanceID から何個目かを知り、時間だけで位置を決める。係数は整数周期なのでループが一致する。
// @harness geometry=sphere radius=0.09 instances=30

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 6
uniform float uCount;   // @default 30
uniform float uFreq;    // @default 13
uniform float uCycles;  // @default 3
uniform float uAmp;     // @default 0.43
varying vec3 vNormalW;
varying float vIndex;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float wave = sin((u * uFreq + ph * uCycles) * TAU);
  vec3 center = vec3((u - 0.5) * 4.2, 1.0 + wave * uAmp, cos((u * uFreq * 0.5 + ph * uCycles) * TAU) * 0.45);
  vNormalW = normal;
  vIndex = u;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vIndex;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.376, 0.424, 0.220), vec3(0.867, 0.631, 0.369), vIndex);
  base = mix(base, vec3(0.157, 0.212, 0.094), smoothstep(0.75, 1.0, vIndex));
  gl_FragColor = vec4(base * (0.25 + 0.85 * ndl), 1.0);
}
