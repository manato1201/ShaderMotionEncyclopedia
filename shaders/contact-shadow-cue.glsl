// 接地の影をシェーダーで出す(GLSL)
// 頂点シェーダーで被写体の箱を浮き沈みさせ、フラグメントシェーダーで床に「球による遮蔽」を解析的に計算する。
// 遮蔽 occ = cosθ · (r / |d|)²(d は床の点から球の中心へのベクトル、θ は d と床の法線のなす角)。
// 球が床に近いほど影は小さく濃く、離れるほど広く薄くなる。影の板やテクスチャは要らない。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6
uniform float uMaxHeight;   // @default 1.2
uniform vec3 uSubjectHalf;  // @default 0.31,0.8,0.31

varying vec3 vWorld;
varying vec3 vNormalW;
varying float vSubject;

float heightAt(float t) {
  return uMaxHeight * (0.5 - 0.5 * cos(6.2831853 * t / uLoop));
}

void main() {
  vec3 p = position;
  // 被写体の箱(原点に立つ)だけを持ち上げる
  float isSubject = step(abs(p.x), uSubjectHalf.x) * step(abs(p.z), uSubjectHalf.z) * step(-0.001, p.y);
  p.y += isSubject * heightAt(uTime);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vSubject = isSubject;
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uMaxHeight;
uniform vec3 uSubjectHalf;
uniform float uOccRadius;   // @default 0.5
uniform float uStrength;    // @default 1.6

varying vec3 vWorld;
varying vec3 vNormalW;
varying float vSubject;

float heightAt(float t) {
  return uMaxHeight * (0.5 - 0.5 * cos(6.2831853 * t / uLoop));
}

// 球(中心 c・半径 r)が点 p(法線 n)を覆う割合
float sphereOcclusion(vec3 p, vec3 n, vec3 c, float r) {
  vec3 d = c - p;
  float l = length(d);
  return max(dot(n, d / l), 0.0) * (r * r) / (l * l);
}

void main() {
  vec3 n = normalize(vNormalW);
  vec3 L = normalize(vec3(-0.4, 0.85, 0.5));
  vec3 base = mix(vec3(0.55, 0.57, 0.6), vec3(1.0, 0.43, 0.38), vSubject);
  vec3 col = base * (0.25 + 0.75 * max(dot(n, L), 0.0));
  // 箱をおおまかに球とみなす(中心は箱の真ん中)
  vec3 c = vec3(0.0, heightAt(uTime) + uSubjectHalf.y, 0.0);
  float occ = (1.0 - vSubject) * sphereOcclusion(vWorld, n, c, uOccRadius);
  col *= 1.0 - clamp(uStrength * occ, 0.0, 0.9);
  gl_FragColor = vec4(col, 1.0);
}
