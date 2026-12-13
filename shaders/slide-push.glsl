// 押し出しの場面転換を頂点シェーダーで再現する(GLSL)
// 箱の列を横へ流し、場面の幅で折り返す。境目が接したまま動く様子を1つの式で書く。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 6
uniform float uWidth;   // @default 4.4  場面の幅(= 移動量)

varying vec3 vNormalW;
varying float vScene;

float progress(float t) {
  float x = mod(t, uLoop);
  float go = smoothstep(1.8, 3.0, x);
  float back = smoothstep(4.8, 6.0, x);
  return x < 3.0 ? go : 1.0 - back;
}

void main() {
  float u = progress(uTime);
  vec4 world = modelMatrix * vec4(position, 1.0);
  // 箱の中心ごと場面の幅で折り返しながら左へ流す(頂点ごとに折り返すと、境目をまたぐ箱が横に伸びる)
  float centerX = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x;
  float wrapped = mod(centerX - uWidth * u + uWidth * 0.5, uWidth) - uWidth * 0.5;
  world.x += wrapped - centerX;
  vScene = step(uWidth * 0.5 - uWidth * u, wrapped);  // 境目より右が次の場面
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vScene;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(1.0, 0.69, 0.34), vec3(0.25, 0.85, 0.78), vScene);
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl), 1.0);
}
