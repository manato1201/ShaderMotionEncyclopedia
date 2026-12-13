// 卓上ランプの調光(暗くなるほど赤みが増す)をフラグメントシェーダーで照らす(GLSL)
// 三角波の調光係数で明るさを落とし、色を暖かい橙へ寄せる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
uniform float uTime;        // 秒
uniform float uLoop;            // @default 8
uniform vec3 uLampPos;          // @default -1.2,1.55,0.2
uniform float uAmbient;         // @default 0.06

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float u = uTime / uLoop;
  float tri = 1.0 - abs(1.0 - 2.0 * (u - floor(u)));
  float level = 0.18 + 0.82 * tri;
  vec3 tint = mix(vec3(1.0, 0.54, 0.24), vec3(1.0, 0.85, 0.66), level);
  vec3 toP = vWorld - uLampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.16 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  vec3 col = vec3(0.82, 0.8, 0.76) * uAmbient + tint * level * att * (0.3 + 0.7 * ndl) * 1.8;
  gl_FragColor = vec4(col, 1.0);
}
