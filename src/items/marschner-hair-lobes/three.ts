// 髪の二重ハイライト・マルシュナー(Three.js)
// 背中まで垂れる長い髪。表面反射(R)の白い帯と、毛の内部を通って出る
// 透過反射(TRT)の色の付いた帯が、位置をずらして 2 本現れる。
// 光が回り込むと帯が移動し、逆光では透過の帯が強まる。
// off は帯が 1 本だけの単純な艶。
import * as THREE from "three";
import { TAU, phase, rng } from "../../kit/math";

export const LOOP = 6;
export type HairState = { lightDeg: number; bandShift: number; backlight: number };
export function hairState(t: number): HairState {
  const a = phase(t, LOOP) * TAU;
  return {
    lightDeg: THREE.MathUtils.radToDeg(Math.sin(a) * 0.9),
    bandShift: 0.42,
    backlight: 0.5 + 0.5 * Math.cos(a),
  };
}

const VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
void main() {
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform vec3 uLightDir;
uniform float uOn;
uniform float uBandR;    // 表面反射の白い帯の中心の高さ(ワールドy)
uniform float uBandTRT;  // 内部透過の色の帯の中心の高さ(Rより下にずれる)
varying vec3 vN;
varying vec3 vW;

float band(vec3 T, vec3 H, float shininess) {
  float th = dot(T, H);
  return pow(sqrt(max(0.0, 1.0 - th * th)), shininess);
}
float gauss(float y, float center, float width) {
  float d = (y - center) / width;
  return exp(-d * d);
}
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);
  vec3 T = normalize(vec3(0.06, -1.0, 0.0)); // 毛流れ(ほぼ真下)
  // 暗い茶色の髪。帯が読めるよう露出は落とす
  vec3 base = vec3(0.105, 0.058, 0.036);
  float diffuse = 0.30 + 0.55 * max(dot(N, L), 0.0);
  vec3 col = base * diffuse;
  // R: 表面反射の白い帯(細い)
  float r = band(normalize(T - N * 0.22), H, 90.0);
  col += vec3(1.0, 0.97, 0.92) * gauss(vW.y, uBandR, 0.085) * (0.45 + 0.75 * r) * 1.15;
  if (uOn > 0.5) {
    // TRT: 毛の内部を通って出る色の付いた帯(Rより下にずれ、幅が広い)
    float trt = band(normalize(T + N * 0.7), H, 34.0);
    float back = pow(max(dot(-L, V), 0.0), 2.0);
    col += vec3(0.92, 0.42, 0.17) * gauss(vW.y, uBandTRT, 0.14)
      * (0.55 + 0.65 * trt) * (0.8 + 1.1 * back);
    // TT: 逆光で透ける淡い光
    col += vec3(0.55, 0.22, 0.08) * back * 0.22;
  }
  // 毛束の縦筋(塊がカーテン状に白く飛ぶのを防ぎ、帯が筋を横切って見える)
  float strand = 0.76 + 0.24 * sin(vW.x * 170.0 + sin(vW.y * 4.0) * 3.0);
  col *= strand;
  gl_FragColor = vec4(col, 1.0);
}`;

export function createLongHair() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#e8c39a", roughness: 0.55 });
  const cloth = new THREE.MeshStandardMaterial({ color: "#33555e", roughness: 0.8 });

  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.55, 10, 32), cloth);
  shoulders.scale.set(1.4, 1, 0.8);
  shoulders.position.y = 0.75;
  shoulders.castShadow = true;
  group.add(shoulders);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 44, 34), skin);
  head.scale.set(0.9, 1.12, 0.96);
  head.position.set(0, 1.72, 0.05);
  head.castShadow = true;
  group.add(head);

  const uniforms = {
    uLightDir: { value: new THREE.Vector3(-0.6, 0.7, 0.6).normalize() },
    uOn: { value: 1 },
    uBandR: { value: 1.88 },
    uBandTRT: { value: 1.46 },
  };
  const hairMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });

  // 髪の塊(後頭部から背中へ)と束
  const mass = new THREE.Mesh(new THREE.SphereGeometry(0.42, 44, 34), hairMat);
  mass.scale.set(0.95, 1.78, 0.78);
  mass.position.set(0, 1.32, -0.22);
  group.add(mass);
  const strandGeo = new THREE.CylinderGeometry(0.016, 0.009, 1.7, 6, 1);
  const rand = rng(19);
  for (let i = 0; i < 190; i++) {
    const x = (rand() - 0.5) * 0.74;
    const z = -0.28 - Math.abs(x) * 0.35 + (rand() - 0.5) * 0.14;
    const strand = new THREE.Mesh(strandGeo, hairMat);
    strand.scale.y = 0.88 + rand() * 0.28;
    strand.position.set(x, 1.12 + (rand() - 0.5) * 0.16, z);
    strand.rotation.z = x * 0.1;
    group.add(strand);
  }

  const keyLight = new THREE.PointLight("#ffe8c8", 6, 0, 2);
  group.add(keyLight);
  return {
    group,
    update(t: number, on: boolean) {
      const a = phase(t, LOOP) * TAU;
      const dir = new THREE.Vector3(Math.sin(a) * 1.6, 0.18, Math.cos(a) * 1.6).normalize();
      uniforms.uLightDir.value.copy(dir);
      uniforms.uOn.value = on ? 1 : 0;
      // 光が回り込むと2本の帯が一緒に上下し、間隔(約0.42)を保って移動する
      const lift = Math.sin(a) * 0.16;
      uniforms.uBandR.value = 1.72 + lift;
      uniforms.uBandTRT.value = 1.30 + lift;
      keyLight.position.copy(dir).multiplyScalar(4.2).add(new THREE.Vector3(0, 1.4, 0));
      // 背中の長い髪をカメラへ向ける(正面からでは髪が頭に隠れて帯が見えない)
      group.rotation.y = Math.PI + Math.sin(a) * 0.16;
    },
  };
}
