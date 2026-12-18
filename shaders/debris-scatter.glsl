// デブリ飛散
// 壁の破片が放射状に飛んで落ち、粉塵が広がる様子を点の集まりで描く。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「その場で崩れ落ちる壁」、on = 1 が「吹き飛んで散らばる破片」。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(6) // @default 6
uniform float uOn;           // 1 = 吹き飛んで散らばる破片 / 0 = その場で崩れ落ちる壁(比較用) // @default 1
uniform float uBlastPower;  // 爆発の勢い(1.0) // @default 1.0
uniform float uGravityScale;  // 重力の強さ(1.0) // @default 1.0
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float frc(float x) { return x - floor(x); }
float hash21(vec2 p) {
  vec2 q = fract(p * vec2(123.34, 345.45));
  float d = dot(q, q + vec2(34.345, 34.345));
  q += vec2(d, d);
  return fract(q.x * q.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (vec2(3.0, 3.0) - f * 2.0);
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
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
float capsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float circle(vec2 p, vec2 c, float r) { return length(p - c) - r; }


vec3 shade(vec2 uv, float ph, float on, float blastPower, float gravityScale) {
  vec2 p = uv;
  vec3 col = mix(vec3(0.16, 0.15, 0.14), vec3(0.38, 0.42, 0.50), smoothstep(0.2, 0.95, p.y));
  col = mix(col, vec3(0.24, 0.21, 0.18), 1.0 - smoothstep(0.17, 0.19, p.y));
  float age = clamp((ph - 0.10) / 0.62, 0.0, 1.0);
  float rewind = smoothstep(0.88, 1.0, ph);
  age = mix(age, 0.0, rewind);
  // 粉塵
  vec2 dustC = vec2(0.5, 0.34 + age * 0.10);
  float dust = exp(-length((p - dustC) * vec2(1.5, 1.0)) * (3.2 - age * 1.6))
    * age * (1.0 - age * 0.55) * on;
  col = mix(col, vec3(0.55, 0.50, 0.44), clamp(dust * (0.5 + 0.5 * fbm(p * 8.0)), 0.0, 0.75));
  // 破片 26 個
  float fi = 0.0;
  for (int i = 0; i < 26; i++) {
    fi += 1.0;
    float h1 = hash21(vec2(fi * 3.7, 11.0));
    float h2 = hash21(vec2(fi * 5.3, 23.0));
    float h3 = hash21(vec2(fi * 7.9, 37.0));
    vec2 start = vec2(0.36 + frc(fi * 0.37) * 0.28, 0.24 + frc(fi * 0.61) * 0.34);
    vec2 dir = normalize(start - vec2(0.5, 0.38) + vec2(0.001, 0.02));
    float speed = (0.25 + h1 * 0.75) * blastPower;
    vec2 vel = dir * speed * on + vec2(0.0, 0.35 * h2 * on);
    vec2 pos = start + vel * age * 0.85;
    pos.y -= gravityScale * age * age * 0.55;
    pos.y = max(pos.y, 0.19 + h3 * 0.02);
    float size = 0.012 + h3 * 0.026;
    float shard = circle(p, pos, size);
    vec3 shardCol = mix(vec3(0.45, 0.38, 0.32), vec3(0.68, 0.60, 0.50), h2);
    col = mix(col, shardCol, 1.0 - smoothstep(0.0, 0.005, shard));
  }
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uBlastPower, uGravityScale);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
