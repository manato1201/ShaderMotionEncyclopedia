// 日の弧と影の回りをシェーダーで(GLSL)
// 時間から太陽の向き d = (cos φ, sin φ·cos λ, −sin φ·sin λ) を求め、その向きで照らす。地平の近くでは弱く暖かい色にする。
// 頂点シェーダーには「平面への影の投影」も入れてある: uShadowPass = 1 で同じ形をもう一度描くと、
// 点を光の向きに沿って床(y = 0)へ押しつぶした影になる(P' = P − d · P.y / d.y)。影の長さは高さ / tan(仰角)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== common ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 12
uniform float uTilt;          // @default 30
uniform float uFrom;          // @default -15
uniform float uTo;            // @default 195
uniform float uShadowPass;    // @default 0

vec3 sunDirection(float t) {
  float phi = radians(mix(uFrom, uTo, mod(t, uLoop) / uLoop));
  float l = radians(uTilt);
  return vec3(cos(phi), sin(phi) * cos(l), -sin(phi) * sin(l));
}

//== vertex ==
varying vec3 vNormalW;

void main() {
  vec3 d = sunDirection(uTime);
  vec4 world = modelMatrix * vec4(position, 1.0);
  if (uShadowPass > 0.5) {
    // 床への影: 光の向きに沿って y = 0 まで押す(太陽が低いほど遠くへ伸びる)
    world.xyz -= d * (world.y / max(d.y, 0.05));
    world.y = 0.002;
  }
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;

void main() {
  vec3 d = sunDirection(uTime);
  if (uShadowPass > 0.5) {
    gl_FragColor = vec4(vec3(0.0), 0.55 * smoothstep(0.0, 0.12, d.y));   // 半透明の黒(混ぜ合わせを有効にして描く)
    return;
  }
  float up = smoothstep(0.0, 0.12, d.y);                                     // 地平の下では 0
  vec3 sunCol = mix(vec3(1.0, 0.63, 0.38), vec3(1.0, 0.95, 0.9), smoothstep(0.05, 0.5, d.y));
  float ndl = max(dot(normalize(vNormalW), d), 0.0);
  vec3 col = vec3(0.89, 0.87, 0.84) * (vec3(0.22, 0.25, 0.3) + sunCol * ndl * up);
  gl_FragColor = vec4(col, 1.0);
}
