// ド・カステリョの分割(割合混合を繰り返す評価)(GLSL / インスタンス描画)
// 組み立ての芯になる位相の計算を頂点シェーダーで再現する。
// gl_InstanceID から何個目かを知り、時間だけで位置を決める。係数は整数周期なのでループが一致する。
// @harness geometry=sphere radius=0.09 instances=31

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 8
uniform float uCount;   // @default 31
uniform float uFreq;    // @default 7
uniform float uCycles;  // @default 4
uniform float uAmp;     // @default 0.19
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
  vec3 base = mix(vec3(0.608, 0.365, 0.898), vec3(0.000, 0.961, 0.831), vIndex);
  base = mix(base, vec3(0.996, 0.894, 0.251), smoothstep(0.75, 1.0, vIndex));
  gl_FragColor = vec4(base * (0.25 + 0.85 * ndl), 1.0);
}
