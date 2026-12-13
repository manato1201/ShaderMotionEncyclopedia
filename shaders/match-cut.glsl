// マッチカットを頂点シェーダーで再現する(GLSL)
// 箱の列を中心のまわりに回し続け、ループの半分で色だけを入れ替える。
// 回転が切り替えをまたいで止まらないことが、形を合わせてつなぐ要点。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
uniform float uSpin;   // @default 60  回転の速さ(度/秒)

varying vec3 vNormalW;
varying float vScene;

void main() {
  float x = mod(uTime, uLoop);
  vScene = step(uLoop * 0.5, x);
  float a = radians(uSpin) * x;
  float c = cos(a);
  float s = sin(a);
  vec4 world = modelMatrix * vec4(position, 1.0);
  // 中心 (0, 0.8) のまわりに画面の面内で回す
  vec2 p = world.xy - vec2(0.0, 0.8);
  world.xy = vec2(0.0, 0.8) + mat2(c, s, -s, c) * p;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vNormalW = vec3(mat2(c, s, -s, c) * n.xy, n.z);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vScene;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(1.0, 0.69, 0.34), vec3(0.25, 0.85, 0.78), vScene);
  vec3 col = base * (0.25 + 0.75 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
