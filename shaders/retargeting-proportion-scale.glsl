// 体格差リターゲット(歩幅の補正)(GLSL)
// 歩幅を脚長×0.92 に比例させ回転数を地面速度へ合わせる最小形。off は同じ歩幅をそのまま移す。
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
uniform float uLoop; // @default 10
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

  vec3 col=mix(vec3(0.70,0.80,0.90),vec3(0.92,0.94,0.94),uv.y);
  float flow=fract(uv.x*8.0-t01*6.0);
  col=mix(col,vec3(0.45,0.46,0.48),rbox(uv,vec2(0.5,0.12),vec2(0.5,0.12))*(0.7+0.3*step(0.5,flow)));
  float fig=0.0; float fig2=0.0;
  for (int s=0;s<2;s++) {
    float tall=s==0?1.0:0.0;
    float leg=mix(0.30,0.46,tall);
    float cx=mix(0.72,0.30,tall);
    float stride=mix(0.34,leg*0.92,on);
    float cad=mix(3.0,1.55/max(stride,0.05)*0.28,on);
    float a=phase*cad;
    vec2 hip=vec2(cx,0.20+leg);
    vec2 sho=hip+vec2(0.02,leg*0.72);
    float f1=sin(a)*stride*0.5;
    float f2=sin(a+3.14159)*stride*0.5;
    float m=smoothstep(0.026,0.018,segd(uv,hip,sho));
    m=max(m,smoothstep(0.024,0.016,segd(uv,hip,vec2(cx+f1,0.20))));
    m=max(m,smoothstep(0.024,0.016,segd(uv,hip,vec2(cx+f2,0.20))));
    m=max(m,disc(uv,sho+vec2(0.02,0.09),0.045));
    if (s==0) { fig=m; } else { fig2=m; }
  }
  col=mix(col,vec3(0.18,0.42,0.85),fig);
  col=mix(col,vec3(0.85,0.35,0.25),fig2);
  fx=on*max(fig,fig2);
  gl_FragColor = vec4(col, 1.0);
}
