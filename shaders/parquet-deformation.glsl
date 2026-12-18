// 少しずつ姿を変えるタイル床(パーケット変形)(GLSL)
// 15×9 のタイルを、波の位置に対する進み具合で市松ごとに逆向きへ回し色を移す最小形。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off。Three.js の ShaderMaterial 用(position・uv と行列は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
const float TAU = 6.28318530718;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}
float disc(vec2 p, vec2 c, float r) { return smoothstep(r, r * 0.85, length(p - c)); }
float rbox(vec2 p, vec2 c, vec2 s) {
  vec2 d = abs(p - c) - s;
  return smoothstep(0.01, -0.01, max(d.x, d.y));
}

void main() {
  vec2 uv = vUv;
  float t01 = fract(uTime / uLoop);
  float phase = t01 * TAU;
  float on = uOn;
  float fx = 0.0;

  vec2 g=vec2(15.0,9.0);
  vec2 id=floor(uv*g);
  vec2 f=fract(uv*g)-0.5;
  float wave=mix(-0.2,1.2,0.5-0.5*cos(phase));
  float k=clamp((wave-id.x/15.0)*3.0+0.5,0.0,1.0)*on;
  float dir=mod(id.x+id.y,2.0)<0.5?1.0:-1.0;
  float ang=k*0.785*dir;
  vec2 q=vec2(f.x*cos(ang)-f.y*sin(ang),f.x*sin(ang)+f.y*cos(ang));
  float tile=smoothstep(0.50,0.46,max(abs(q.x),abs(q.y)));
  vec3 a=vec3(0.91,0.87,0.79);
  vec3 b=vec3(0.36,0.48,0.58);
  vec3 tileCol=mix(a,b,mod(id.x+id.y,2.0));
  tileCol=mix(tileCol,vec3(0.85,0.45,0.30),k*0.45);
  vec3 col=mix(vec3(0.16,0.17,0.20),tileCol,tile);
  fx=on*k;
  gl_FragColor = vec4(col, 1.0);
}
