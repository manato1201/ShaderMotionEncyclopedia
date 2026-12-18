// 流れる模様・フローノイズ(Three.js)
// 水盤の水面に、勾配ベクトルを時間で回すフローノイズを描く。模様がスクロール
// するのではなく、その場で渦を巻くように形を変えながら流れ続ける。
// 勾配の回転は 1 ループでちょうど 1 回転し、頭と尻の絵が一致する。
// off は時刻を止めた静止した模様。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 6;
export const flowAngleDeg = (t: number, on: boolean): number =>
  on ? phase(t, LOOP) * 360 : 0;

const VERT = /* glsl */ `
varying vec2 vP;
void main() {
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform float uAngle;
varying vec2 vP;

vec2 hashGrad(vec2 p) {
  float a = fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453) * 6.2831853;
  return vec2(cos(a), sin(a));
}
float flowNoise(vec2 p, float ang) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float c = cos(ang), s = sin(ang);
  mat2 rot = mat2(c, -s, s, c);
  float a = dot(rot * hashGrad(i), f);
  float b = dot(rot * hashGrad(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float d = dot(rot * hashGrad(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float e = dot(rot * hashGrad(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(d, e, u.x), u.y);
}
void main() {
  vec2 p = vP * 2.6;
  float n = 0.0, amp = 0.55, fr = 1.0;
  for (int o = 0; o < 4; o++) {
    n += amp * flowNoise(p * fr, uAngle * (1.0 + float(o) * 0.35));
    fr *= 2.03;
    amp *= 0.5;
  }
  float v = n * 0.5 + 0.5;
  vec3 deep = vec3(0.015, 0.10, 0.16);
  vec3 teal = vec3(0.05, 0.45, 0.48);
  vec3 foam = vec3(0.85, 0.95, 0.92);
  vec3 col = mix(deep, teal, smoothstep(0.25, 0.62, v));
  col = mix(col, foam, smoothstep(0.68, 0.86, v));
  float r = length(vP);
  col *= 1.0 - smoothstep(1.35, 1.62, r) * 0.35;
  gl_FragColor = vec4(col, 1.0);
}`;

export function createFlowBasin() {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#4a4d52", roughness: 0.9 });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.45, 0.62, 56), stoneMat);
  basin.position.y = 0.55;
  basin.castShadow = basin.receiveShadow = true;
  group.add(basin);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.11, 16, 72), stoneMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.88;
  rim.castShadow = true;
  group.add(rim);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 0.3, 40), stoneMat);
  leg.position.y = 0.15;
  group.add(leg);

  const uniforms = { uAngle: { value: 0 } };
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1.68, 72),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.9;
  group.add(water);

  // 竹の注ぎ口と落ちる水の筋
  const bamboo = new THREE.MeshStandardMaterial({ color: "#7a9a4e", roughness: 0.7 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 20), bamboo);
  pipe.rotation.z = Math.PI / 2.6;
  pipe.position.set(-1.75, 1.75, -0.5);
  pipe.castShadow = true;
  group.add(pipe);
  const stream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.03, 0.75, 12),
    new THREE.MeshStandardMaterial({
      color: "#bfe8ea", roughness: 0.1, transparent: true, opacity: 0.65,
    }),
  );
  stream.position.set(-1.12, 1.28, -0.5);
  group.add(stream);

  return {
    group,
    update(t: number, on: boolean) {
      uniforms.uAngle.value = on ? phase(t, LOOP) * TAU : 0;
      stream.scale.y = 1 + Math.sin(phase(t, LOOP) * TAU * 6) * 0.04;
    },
  };
}
