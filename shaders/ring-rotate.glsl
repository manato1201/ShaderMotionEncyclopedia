// 輪に並べて回すを頂点シェーダーで再現する(GLSL)
// 配置はシーン側で輪にしておく(12 個を 30° 間隔で半径 2.0 の輪に置く)。
// シェーダーは中心のまわりに 6 秒で 1 周だけ回す。全頂点に同じ回転を掛けるので、
// 角度の等間隔と並びの順序はそのまま保たれる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform vec3 uCenter;         // @default 0,0,0

varying vec3 vNormalW;
varying float vDepth;
varying float vSector;        // 回す前の角度を 30° 刻みで数えたもの(等間隔の目安)

void main() {
  float angle = 6.28318530718 * fract(uTime / uLoop);
  float c = cos(angle);
  float s = sin(angle);
  // Y 軸まわりの回転。+Z の点は (sin, 0, cos) へ移る
  mat3 rot = mat3(c, 0.0, -s,
                  0.0, 1.0, 0.0,
                  s, 0.0, c);

  vec4 placed = modelMatrix * vec4(position, 1.0);
  vSector = atan(placed.x - uCenter.x, placed.z - uCenter.z) / 6.28318530718 * 12.0;
  vec3 world = uCenter + rot * (placed.xyz - uCenter);
  vNormalW = normalize(rot * (mat3(modelMatrix) * normal));
  vec4 view = viewMatrix * vec4(world, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
varying vec3 vNormalW;
varying float vDepth;
varying float vSector;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  // 30° ごとに明るさをわずかに変え、等間隔の区切りが回っていくのが見えるようにする
  float sector = mix(0.9, 1.0, step(0.5, fract(vSector)));
  vec3 col = vec3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl) * sector;
  col = mix(col, vec3(0.06, 0.07, 0.08), clamp(vDepth / 30.0, 0.0, 1.0));   // 遠いほど暗く
  gl_FragColor = vec4(col, 1.0);
}
