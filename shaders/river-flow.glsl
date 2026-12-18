// 川の流れ
// 川面の板に流れ方向へ伸ばしたノイズの筋を流し、岸際と岩の周りだけ泡を白くする。
// 筋の時間係数は整数周期なので 6 秒で頭と尻が一致する。uOn = 0 では筋も泡も止まる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。

//== vertex ==
varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;
void main() {
  vLocal = position.xy;
  vUv = uv;
  vPos = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;  // 秒
uniform float uLoop;  // ループ秒数(6)
uniform float uOn;  // 比較用: 1 = 流れる / 0 = 静止
uniform float uFoam;  // 泡の濃さ
uniform vec3 uDeepColor;  // 深い所の色
uniform vec3 uShallowColor;  // 浅い所の色
uniform vec3 uLightDir;  // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
vec3 applyFog(vec3 col, float depth) {
  float f = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f);
}

void main() {
  vec2 p = vLocal; // x: -2.3..2.3(流れ方向) / y: -0.85..0.85(岸から岸)
  float flow = uOn * uTime / uLoop;
  // 流れ方向に伸ばした筋: x を圧縮し、時間で下流へ運ぶ(6 秒で整数周期)
  float streak = fbm(vec2(p.x * 1.4 - flow * 6.0, p.y * 5.6));
  float streak2 = fbm(vec2(p.x * 3.2 - flow * 12.0 + 7.0, p.y * 11.0));
  float shore = smoothstep(0.85, 0.25, abs(p.y)); // 中央 1 / 岸際 0
  vec3 col = mix(uShallowColor, uDeepColor, shore);
  col += (streak - 0.5) * 0.16 + (streak2 - 0.5) * 0.08;
  // 泡: 岸際と岩(2 か所)の周りで、流れる筋の山だけ白くする
  float rockD = min(length(p - vec2(-0.9, 0.25)), length(p - vec2(1.15, -0.3)));
  float foamZone = clamp(smoothstep(0.62, 0.85, abs(p.y)) + smoothstep(0.42, 0.16, rockD), 0.0, 1.0);
  float foam = foamZone * smoothstep(0.58, 0.78, streak2) * uFoam * (0.25 + 0.75 * uOn);
  col = mix(col, vec3(0.92, 0.97, 0.97), clamp(foam, 0.0, 1.0));
  // 空の映り込み: 視線が浅いほど明るく
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fres = pow(1.0 - max(dot(V, normalize(vNormalW)), 0.0), 3.0);
  col += uSkyColor * fres * 0.9;
  col = applyFog(col, vDepth);
  gl_FragColor = vec4(col, 1.0);
}

