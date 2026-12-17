// 周波数帯域を広げる出現(粗い形から細部へ)(GLSL)
// 干渉模様の模様を位相 ph = fract(uTime / uLoop) で進める。時間の係数は整数周期(uCycles)なので
// ループの頭と尻で絵が一致する。uOn = 0 では模様を消し、地の色だけにする(比較用)。
//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPosW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uFreq; // @default 13
uniform float uCycles; // @default 3
uniform float uAmp; // @default 0.24
uniform vec3 uColorA; // @default 0.2275, 0.5255, 1.0000
uniform vec3 uColorB; // @default 0.5137, 0.2196, 0.9255
uniform vec3 uColorC; // @default 1.0000, 0.7451, 0.0431
uniform vec3 uLightDir; // @default -0.4, 0.75, 0.5
uniform vec3 uLightColor; // @default 2.6, 2.5, 2.4
uniform vec3 uSkyColor; // @default 0.2, 0.25, 0.3
uniform vec3 uGroundColor; // @default 0.02, 0.02, 0.02
uniform vec3 uFogColor; // @default 0.005, 0.006, 0.008
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float r = length(p) * 2.0;
  float ang = atan(p.y, p.x);
  float ph = fract(uTime / uLoop);
  float v = 0.5 + 0.5 * sin((uv.x * uFreq + sin(uv.y * uFreq * 1.7 + ph * uCycles * TAU) * 1.6) * TAU) * sin((uv.y * uFreq * 0.8 - ph * uCycles) * TAU); v = clamp(v, 0.0, 1.0);
  vec3 pat3 = mix(uColorA, uColorB, smoothstep(0.15, 0.85, v));
  pat3 = mix(pat3, uColorC, smoothstep(0.82, 0.98, v) * 0.85);
  vec3 base = mix(uColorA * 0.22, uColorA * 0.38, uv.y);
  // 改善: 等値線と段差で原理の分布を読めるようにし、左半分に off・右半分に on を並べる
  float contour = 1.0 - smoothstep(0.0, 0.08, abs(fract(v * 6.0) - 0.5));
  pat3 *= 0.78 + 0.44 * step(0.5, fract(v * 5.0));
  pat3 = mix(pat3, vec3(0.04), contour * 0.5);
  vec3 offCol = mix(vec3(dot(base, vec3(0.333))), base, 0.3) * 0.85;
  float split = step(0.0, vPosW.x);
  vec3 col = mix(offCol, pat3, uOn * split);
  col = mix(col, vec3(1.0), (1.0 - smoothstep(0.0, 0.012, abs(vPosW.x))) * uOn * 0.9);
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, normalize(uLightDir)), 0.0);
  float rim = pow(1.0 - abs(N.z), 3.0);
  col *= 0.72 + 0.38 * ndl;
  col += uColorC * rim * 0.35 * uOn;
  float fogF = smoothstep(uFogNear, uFogFar, length(vPosW - cameraPosition));
  col = mix(col, uFogColor, fogF);
  gl_FragColor = vec4(col, 1.0);
}
