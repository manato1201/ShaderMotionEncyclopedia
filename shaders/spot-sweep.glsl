// スポットの走査をフラグメントシェーダーで照らす(GLSL)
// スポットの的を「移る → 留まる」の区分の式で時間から決め、画素ごとに円錐の内外と拡散で明るさを出す。
// 円錐の縁は smoothstep(cos 外側, cos 内側, cos 角)でぼかす。環境光はごく弱くして、光の当たる所へ目を集める。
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
uniform float uStep;        // @default 1.1
uniform float uMove;        // @default 0.45
uniform vec3 uSpotPos;      // @default 0,6,4
uniform float uInner;       // @default 6
uniform float uOuter;       // @default 10
uniform float uAmbient;     // @default 0.06

varying vec3 vWorld;
varying vec3 vNormalW;

// 的が留まる 4 か所(左・中・右・中)を巡る
vec3 stop(float i) {
  float k = mod(i, 4.0);
  float x = k < 0.5 ? -1.6 : (k < 1.5 ? 0.0 : (k < 2.5 ? 1.6 : 0.0));
  return vec3(x, 0.8, -1.8);
}

vec3 sweepTarget(float t) {
  float i = floor(t / uStep);
  float u = smoothstep(0.0, uMove, t - i * uStep);
  return mix(stop(i - 1.0), stop(i), u);
}

void main() {
  vec3 n = normalize(vNormalW);
  vec3 dir = normalize(sweepTarget(uTime) - uSpotPos);
  vec3 toP = normalize(vWorld - uSpotPos);
  float cone = smoothstep(cos(radians(uOuter)), cos(radians(uInner)), dot(toP, dir));
  float ndl = max(dot(n, -toP), 0.0);
  vec3 col = vec3(0.86, 0.83, 0.78) * (uAmbient + cone * ndl * 1.4) + vec3(0.08, 0.05, 0.02) * cone;
  gl_FragColor = vec4(col, 1.0);
}
