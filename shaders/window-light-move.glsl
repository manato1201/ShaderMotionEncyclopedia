// 窓明かりの移動(太陽の向きで影が滑る)をフラグメントシェーダーで照らす(GLSL)
// 太陽の方位で明るい帯を滑らせ、桟の影を帯の切れ目として出す。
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
uniform float uLoop;            // @default 10
uniform float uAmpDeg;          // @default 38
uniform float uAmbient;         // @default 0.09

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float az = radians(uAmpDeg) * cos(6.2831853 * uTime / uLoop);
  vec3 L = normalize(vec3(-0.75, 0.8, 0.35 + 0.6 * sin(az)));
  float ndl = max(dot(n, L), 0.0);
  float q = vWorld.x * 0.55 + vWorld.z * 0.9 - 2.4 * sin(az) + vWorld.y * 0.4;
  float qf = q - floor(q);
  float mullion = smoothstep(0.04, 0.16, abs(qf - 0.5));
  float lightPatch = (1.0 - smoothstep(1.4, 2.6, abs(vWorld.x - 2.2 * sin(az)))) * (1.0 - smoothstep(1.2, 2.4, abs(vWorld.z + 0.4)));
  vec3 col = vec3(0.84, 0.82, 0.78) * (uAmbient + ndl * (0.15 + lightPatch * mullion * 1.5)) + vec3(0.08, 0.05, 0.01) * lightPatch * mullion;
  gl_FragColor = vec4(col, 1.0);
}
