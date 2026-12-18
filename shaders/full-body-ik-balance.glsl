// 全身IK(重心を保って届く)(GLSL)
// 棚の玉へ、腰の移動・体幹の傾き・反対の腕の釣り合いと2ボーンIKの肘位置で届かせる。
// 板の uv に対する最小再現で、デモの場面そのものではない。uOn = 0 が比較の off。
// 時間は位相 ph = fract(uTime / uLoop) で進み、ループの頭と尻で絵が一致する。
//== common ==

const float TAU = 6.28318530718;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm2(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; } return v; }
float voroEdge(vec2 p) { vec2 ip = floor(p); vec2 fp = fract(p); float f1 = 8.0; float f2 = 8.0;
  for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j));
    vec2 o = vec2(hash21(ip + g), hash21(ip + g + vec2(19.19, 7.7))); vec2 r = g + o - fp; float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; } } }
  return sqrt(f2) - sqrt(f1); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0); return length(pa - ba * h); }
float sdBox2(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, vec2(0.0, 0.0))) + min(max(d.x, d.y), 0.0); }

//== vertex ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - vec2(0.38, 0.16)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.18, 0.20, 0.26), vec3(0.34, 0.38, 0.46), uv.y);
  float reach = 0.5 - 0.5 * cos(ph * TAU);
  vec2 ball = vec2(0.62, 0.78);
  float shelf = sdBox2(p - vec2(0.62, 0.66), vec2(0.34, 0.025));
  vec3 col = mix(bg, vec3(0.45, 0.34, 0.24), smoothstep(0.006, -0.006, shelf));
  vec2 hip = vec2(mix(0.0, 0.20, on) * reach, 0.46 - mix(0.0, 0.07, on) * reach);
  vec2 shoulder = hip + vec2(mix(0.02, 0.20, on) * reach, 0.40);
  vec2 handOn = mix(shoulder + vec2(0.34, 0.10), ball, reach);
  vec2 handOff = shoulder + vec2(0.42, 0.16) * reach + vec2(0.05, -0.05);
  vec2 hand = mix(handOff, handOn, on);
  float l1 = 0.34; float l2 = 0.32;
  vec2 toHand = hand - shoulder;
  float dist = clamp(length(toHand), 0.05, l1 + l2 - 0.01);
  float cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2.0 * l1 * dist), -1.0, 1.0);
  float baseAng = atan(toHand.y, toHand.x);
  float elbowAng = baseAng - acos(cosA);
  vec2 elbow = shoulder + vec2(cos(elbowAng), sin(elbowAng)) * l1;
  float arm = min(sdSeg(p, shoulder, elbow), sdSeg(p, elbow, hand)) - 0.045;
  vec2 otherHand = shoulder + vec2(mix(-0.10, -0.38, on) * reach, -0.28);
  float otherArm = sdSeg(p, shoulder, otherHand) - 0.045;
  float legs = min(sdSeg(p, hip, vec2(-0.14, 0.0)), sdSeg(p, hip, vec2(0.18, 0.0))) - 0.055;
  float torso = sdSeg(p, hip, shoulder) - 0.105;
  col = mix(col, vec3(0.22, 0.26, 0.38), smoothstep(0.008, -0.008, legs));
  col = mix(col, vec3(0.85, 0.55, 0.30), smoothstep(0.008, -0.008, min(torso, min(arm, otherArm))));
  col = mix(col, vec3(0.98, 0.82, 0.25), smoothstep(0.008, -0.008, length(p - ball) - 0.075));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
