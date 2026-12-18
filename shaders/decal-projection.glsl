// デカール投影
// ワールド座標を投影機の空間(uProjMatrix)に移し、箱の内側だけ絵を貼る。
// 縁のフェードと、表面の法線が投影方向を向く度合いで薄くする。
// 同じシェーダーを壁・床・物の複製メッシュに重ねて描く。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform mat4 uProjMatrix;
varying vec4 vProj;
void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vProj = uProjMatrix * modelMatrix * vec4(position, 1.0);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uOpacity;  // デカールの不透明度
uniform float uFade;  // 投影箱の縁のぼかし
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
// 拡散+半球環境光+霧。albedo は線形色
vec3 shade(vec3 albedo, vec3 n) {
  float ndl = max(dot(n, uLightDir), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
  return albedo * (uLightColor * ndl * 0.52 + amb * 0.75);
}
vec3 applyFog(vec3 col) {
  float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f * f);
}

uniform sampler2D uDecalTex;
uniform vec3 uProjDir;
varying vec4 vProj;
void main() {
  if (vProj.w <= 0.0) discard;
  vec3 ndc = vProj.xyz / vProj.w;
  vec2 duv = ndc.xy * 0.5 + 0.5;
  if (duv.x < 0.0 || duv.x > 1.0 || duv.y < 0.0 || duv.y > 1.0) discard;
  if (ndc.z < -1.0 || ndc.z > 1.0) discard;
  vec4 tex = texture2D(uDecalTex, duv);
  // 縁のフェード(投影箱の横方向)
  float edge = smoothstep(0.0, uFade, duv.x) * (1.0 - smoothstep(1.0 - uFade, 1.0, duv.x))
             * smoothstep(0.0, uFade, duv.y) * (1.0 - smoothstep(1.0 - uFade, 1.0, duv.y));
  // 投影方向に直交する面では伸びるので薄くする
  vec3 n = normalize(vNormal);
  float facing = clamp(dot(n, -uProjDir), 0.0, 1.0);
  float alpha = tex.a * edge * smoothstep(0.04, 0.42, facing) * uOpacity * uOn;
  if (alpha < 0.004) discard;
  vec3 col = shade(tex.rgb, n);
  gl_FragColor = vec4(applyFog(col), alpha);
}
