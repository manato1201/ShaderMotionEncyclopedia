// 光の柱と塵(体積光の筋)をフラグメントシェーダーで照らす(GLSL)
// 傾く光の軸からの距離で柱の明るさを出し、軸方向で薄くする。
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
uniform float uAmbient;         // @default 0.07

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float sway = 0.35 * cos(6.2831853 * uTime / uLoop);
  vec3 origin = vec3(-1.6, 4.2, -1.0);
  vec3 dir = normalize(vec3(sway, -1.0, 0.28));
  vec3 rel = vWorld - origin;
  float along = dot(rel, dir);
  float perp = length(rel - dir * along);
  float shaft = exp(-perp * perp * 1.6) * smoothstep(0.0, 1.6, along) * (1.0 - smoothstep(4.6, 6.6, along));
  vec3 L = normalize(vec3(-sway, 1.0, -0.28));
  float ndl = max(dot(n, L), 0.0);
  vec3 col = vec3(0.83, 0.81, 0.77) * (uAmbient + 0.14 * ndl) + vec3(1.0, 0.82, 0.55) * shaft * (0.35 + 0.65 * ndl) * 1.5;
  gl_FragColor = vec4(col, 1.0);
}
