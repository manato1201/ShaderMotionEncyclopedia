// 辺の色がつながるタイル模様（ワンタイル）(GLSL)
// タイル 8×6 の辺の色を共有辺のハッシュで決め、隣と一致させて道と川をつなぐ最小形。off はタイルごとに決めて途切れさせる。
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
uniform float uLoop; // @default 6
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

  vec2 g=vec2(8.0,6.0);
  vec2 id=floor(uv*g);
  vec2 f=fract(uv*g);
  float eL=on>0.5?floor(hash21(vec2(id.x,id.y*3.0+1.0))*3.0):floor(hash21(vec2(id.x*7.0,id.y))*3.0);
  float eR=on>0.5?floor(hash21(vec2(id.x+1.0,id.y*3.0+1.0))*3.0):floor(hash21(vec2(id.x*7.0+3.0,id.y))*3.0);
  float eB=on>0.5?floor(hash21(vec2(id.x*3.0+2.0,id.y))*3.0):floor(hash21(vec2(id.x,id.y*7.0))*3.0);
  float eT=on>0.5?floor(hash21(vec2(id.x*3.0+2.0,id.y+1.0))*3.0):floor(hash21(vec2(id.x,id.y*7.0+3.0))*3.0);
  vec3 col=vec3(0.49,0.61,0.39);
  float road=0.0; float river=0.0;
  vec2 c=vec2(0.5,0.5);
  if (eL>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,vec2(0.0,0.5))); if (eL>1.5) { river=max(river,m); } else { road=max(road,m); } }
  if (eR>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,vec2(1.0,0.5))); if (eR>1.5) { river=max(river,m); } else { road=max(road,m); } }
  if (eB>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,vec2(0.5,0.0))); if (eB>1.5) { river=max(river,m); } else { road=max(road,m); } }
  if (eT>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,vec2(0.5,1.0))); if (eT>1.5) { river=max(river,m); } else { road=max(road,m); } }
  float sway=0.02*sin(phase+id.x);
  col=mix(col,vec3(0.69,0.54,0.33),road);
  col=mix(col,vec3(0.29,0.53,0.66),river);
  col*=0.92+0.08*sway*10.0;
  fx=on*max(road,river);
  gl_FragColor = vec4(col, 1.0);
}
