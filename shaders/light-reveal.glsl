// 暗転から明かりがつく(GLSL)
// 環境光・キーライト・逆光の 3 つの項を、それぞれ別の時刻の smoothstep で 0 → 1 に上げて足す。
// 環境光は上下の色の混ぜ(形の影だけ)、キーは拡散(立体と陰)、逆光は視線と光の向きから縁だけを光らせる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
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
uniform float uTime;          // 秒
uniform vec2 uAmbientCue;     // @default 0.6,1.6
uniform vec2 uKeyCue;         // @default 2.2,3.2
uniform vec2 uRimCue;         // @default 3.8,4.6
uniform vec2 uOutCue;         // @default 7.0,7.8
uniform vec3 uKeyDir;         // @default -0.6,0.55,0.6
uniform vec3 uRimDir;         // @default 0.5,0.5,-0.7

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  vec3 v = normalize(cameraPosition - vWorld);
  float fade = 1.0 - smoothstep(uOutCue.x, uOutCue.y, uTime);
  float a = smoothstep(uAmbientCue.x, uAmbientCue.y, uTime) * fade;
  float k = smoothstep(uKeyCue.x, uKeyCue.y, uTime) * fade;
  float r = smoothstep(uRimCue.x, uRimCue.y, uTime) * fade;

  vec3 albedo = vec3(0.86, 0.83, 0.78);
  vec3 ambient = mix(vec3(0.05, 0.04, 0.035), vec3(0.22, 0.26, 0.3), n.y * 0.5 + 0.5);
  float key = max(dot(n, normalize(uKeyDir)), 0.0);
  // 逆光: 光が後ろから来ていて(視線と逆向き)、面が横を向いている所ほど明るい
  vec3 rd = normalize(uRimDir);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * max(dot(-v, rd), 0.0) * max(dot(n, rd) + 0.4, 0.0);
  vec3 col = albedo * (ambient * a + vec3(1.0, 0.95, 0.88) * key * k) + vec3(0.75, 0.9, 1.0) * rim * r * 1.5;
  gl_FragColor = vec4(col + vec3(0.02), 1.0);
}
