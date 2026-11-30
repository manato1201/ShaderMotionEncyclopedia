// つぶれと伸びを頂点シェーダーで付ける(GLSL / インスタンス描画)
// 球の中心の高さ(放物線)と縦の倍率 sy を時間だけで決め、頂点を (1/√sy, sy, 1/√sy) 倍する(体積を保つ)。
// 空中は速さ |vy| に比例して伸び、接地の間は sin でつぶれる(底は地面に付けたまま)。
// gl_InstanceID ごとに伸びとつぶれの強さを 0 / 0.5 / 1 倍にして横に並べる(左がふつうの球)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.32 instances=3

//== vertex ==
uniform float uTime;          // 秒
uniform float uHeight;        // @default 1.5
uniform float uRadius;        // @default 0.32
uniform float uAir;           // @default 0.88
uniform float uContact;       // @default 0.12
uniform float uStretch;       // @default 0.35
uniform float uSquash;        // @default 0.42
uniform float uSpacing;       // @default 1.1

varying vec3 vNormalW;

void main() {
  float i = float(gl_InstanceID);
  float amount = i * 0.5;                                   // 0 / 0.5 / 1
  float period = uAir + uContact;
  float x = mod(uTime, period);
  float y, sy;
  if (x < uAir) {
    float u = x / uAir;
    y = uRadius + uHeight * 4.0 * u * (1.0 - u);           // 放物線
    float speed = abs(1.0 - 2.0 * u);                       // |vy| / vmax
    float ramp = smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.9, 1.0, u));
    sy = 1.0 + amount * uStretch * speed * ramp;
  } else {
    float w = (x - uAir) / uContact;
    sy = 1.0 - amount * uSquash * sin(3.14159265 * w);
    y = uRadius * sy;                                       // 底は地面に付けたまま
  }
  vec3 scale = vec3(inversesqrt(sy), sy, inversesqrt(sy));  // sx · sy · sz = 1
  vec3 center = vec3((i - 1.0) * uSpacing, y, 0.0);

  vNormalW = normalize(normal / scale);                     // 拡大の逆で法線を直す
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position * scale, 1.0);
}

//== fragment ==
varying vec3 vNormalW;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(1.0, 0.43, 0.38);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
