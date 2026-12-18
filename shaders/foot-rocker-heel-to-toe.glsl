// かかとからつま先への転がり(GLSL)
// 接地点がかかと→足裏→つま先へ移り、足は接地点を支点に転がる。
// 傾きは+24°から-36°へ、接地点は滑らない。
// uOn = 1 が技法側、0 が比較側(足裏全体が平らに着く)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=48
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uStride; // @default 1.5  歩幅
uniform float uCount; // @default 48
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float stance = ph < 0.62 ? ph / 0.62 : 0.0;
  float swing = ph >= 0.62 ? (ph - 0.62) / 0.38 : 0.0;
  float pitch = uOn > 0.5 ? (24.0 - 60.0 * stance) * 0.01745329 : 0.0;
  pitch += sin(swing * 3.14159265) * 0.25;
  float rootX = -uStride * 0.5 + uStride * (ph < 0.62 ? stance * 0.62 : 0.62 + swing * 0.38);
  float lift = sin(swing * 3.14159265) * 0.34;
  vec2 pos = vec2(0.0, 0.0);
  float isContact = 0.0;
  if (u > 0.96) {
    pos = vec2(rootX + (stance - 0.5) * 0.78, 0.03);
    isContact = 1.0;
  } else if (u < 0.62) {
    float s = u / 0.62;
    vec2 local = vec2((s - 0.5) * 0.78, 0.07 + sin(s * 3.14159265) * 0.05);
    pos = vec2(rootX + local.x * cos(pitch) - local.y * sin(pitch), lift + local.x * sin(pitch) + local.y * cos(pitch));
  } else {
    float s = (u - 0.62) / 0.34;
    vec2 ankleLocal = vec2(-0.22, 0.13);
    vec2 ankle = vec2(rootX + ankleLocal.x * cos(pitch) - ankleLocal.y * sin(pitch),
                      lift + ankleLocal.x * sin(pitch) + ankleLocal.y * cos(pitch));
    pos = ankle + vec2(sin(s * 0.5) * 0.3, s * 1.05);
  }
  vec3 center = vec3(pos.x, pos.y + 0.25, 0.0);
  float shade = u;
  float pscale = isContact > 0.5 ? 1.6 : 1.0;
  vec3 col = isContact > 0.5 ? vec3(0.95, 0.76, 0.30) : (u < 0.62 ? vec3(0.70, 0.23, 0.18) : vec3(0.23, 0.43, 0.65));
  vCol = col;
  vShade = shade;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position * pscale * 1.35, 1.0);
}

//== fragment ==
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  gl_FragColor = vec4(vCol * (0.35 + 0.75 * ndl) * (0.55 + 0.45 * vShade), 1.0);
}
