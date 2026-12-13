// 放物運動(投げた物の軌跡)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 水平は等速 x = vx·τ、垂直は y = vy·τ − ½·g·τ²。重ねると放物線になる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.11 instances=13

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 4
uniform float uCount; // @default 13
uniform float uSpeed; // @default 3.2
uniform float uAngle; // @default 0.8727
uniform float uGravity; // @default 4.9

varying vec3 vNormalW;
varying float vFrac;

vec2 flightAt(float tau) {
  float vx = uSpeed * cos(uAngle);
  float vy = uSpeed * sin(uAngle);
  float flight = 2.0 * vy / uGravity;
  float x = clamp(tau, 0.0, flight);
  return vec2(vx * x, vy * x - 0.5 * uGravity * x * x);
}

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  float vx = uSpeed * cos(uAngle);
  float vy = uSpeed * sin(uAngle);
  float flight = 2.0 * vy / uGravity;
  float range = vx * flight;
  if (i < 0.5) {
    vec2 s = flightAt(x - 0.5);
    float back = smoothstep(2.4, 3.5, x);
    s *= 1.0 - back;
    return vec3(-range * 0.5 + s.x, 0.35 + s.y, 0.0);
  }
  vec2 d = flightAt(flight * i / uCount);
  return vec3(-range * 0.5 + d.x, 0.35 + d.y, 0.0);
}

void main() {
  float i = float(gl_InstanceID);
  vec3 center = centerOf(i, uTime);
  vNormalW = normal;
  vFrac = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFrac;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.25, 0.85, 0.78), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
