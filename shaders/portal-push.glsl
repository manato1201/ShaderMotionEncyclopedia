// 枠をくぐって別の場所へ(GLSL)
// カメラを枠に向かって進めては戻すビュー行列を頂点シェーダーで組み、フラグメントシェーダーで「どちらの場所が見えるか」を画素ごとに決める。
// カメラから画素の点への線が枠の面を開口の内側で横切れば向こうの場所(B)、それ以外はカメラがいる側の場所。
// 実際の場面では、各場所の物の素材にこの判定を入れて、見えない場所の画素を discard する。
// ここでは 1 つの形を 2 つの場所の色(A = 石の色、B = 青緑)で塗り分けて、判定だけを見せる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・projectionMatrix は Three.js が渡す(ビュー行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;       // 秒
uniform float uLoop;       // @default 10
uniform vec3 uCamFrom;     // @default 0.8,1.0,8
uniform vec3 uCamTo;       // @default 0.8,1.0,-6

varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vCam;

mat4 lookAt(vec3 eye, vec3 target, vec3 up) {
  vec3 z = normalize(eye - target);
  vec3 x = normalize(cross(up, z));
  vec3 y = cross(z, x);
  return mat4(
    x.x, y.x, z.x, 0.0,
    x.y, y.y, z.y, 0.0,
    x.z, y.z, z.z, 0.0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1.0);
}

void main() {
  // 0 → 1 → 0(半分で枠の向こうへ入り、後半で戻る)
  float u = 0.5 - 0.5 * cos(6.2831853 * uTime / uLoop);
  vec3 eye = mix(uCamFrom, uCamTo, u);
  mat4 view = lookAt(eye, eye + vec3(0.0, -0.05, -1.0), vec3(0.0, 1.0, 0.0));
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vCam = eye;
  gl_Position = projectionMatrix * view * world;
}

//== fragment ==
uniform vec3 uPortalRect;  // @default 0.8,0.6,2.2
uniform float uPortalZ;    // @default -2.7
uniform float uPortalOn;   // @default 1

varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vCam;

// 0 = A(枠の面より手前)、1 = B。uPortalRect = 開口の中心 x・半幅・高さ、uPortalZ = 枠の面の z
float visibleWorld(vec3 cam, vec3 p) {
  float viewW = cam.z >= uPortalZ ? 0.0 : 1.0;
  float cz = cam.z - uPortalZ, pz = p.z - uPortalZ;
  if (uPortalOn < 0.5 || cz * pz >= 0.0) return viewW;
  vec3 x = cam + (p - cam) * (cz / (cz - pz));
  bool inside = abs(x.x - uPortalRect.x) < uPortalRect.y && x.y > 0.0 && x.y < uPortalRect.z;
  return inside ? 1.0 - viewW : viewW;
}

void main() {
  float w = visibleWorld(vCam, vWorld);
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.8, 0.77, 0.72), vec3(0.2, 0.75, 0.7), w);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
