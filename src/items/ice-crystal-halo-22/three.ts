/* 太陽の周りの氷晶ハロ(22度環)(Three.js)
   冬の空の実景。薄雲の中の氷晶がプリズムとして働き、太陽から 22 度の方向に
   光が集まって環になる。環の内側は赤く、外側は青い。on で環が現れ、off は
   太陽と薄雲だけの空。手前には雪の丘と松、見上げる人影を置く。 */
import * as THREE from "three";
import { pine } from "../../kit/dressing";

export const LOOP = 6;

export function createHaloSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOn: { value: 1 },
      uTime: { value: 0 },
    },
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOn;
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
                   mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      void main() {
        vec2 uv = vUv;
        // 冬の昼の空: 地平は白く、上が青い
        vec3 col = mix(vec3(0.82, 0.88, 0.94), vec3(0.30, 0.52, 0.78), smoothstep(0.05, 0.95, uv.y));
        // 薄雲(巻雲)の筋。ゆっくり流れる
        float cirrus = noise(vec2(uv.x * 5.0 + uTime * 0.008, uv.y * 22.0));
        cirrus = smoothstep(0.45, 0.85, cirrus) * 0.35;
        col = mix(col, vec3(0.96, 0.97, 0.99), cirrus);

        vec2 sunPos = vec2(0.5, 0.62);
        vec2 d = (uv - sunPos) * vec2(1.78, 1.0); // 板の縦横比ぶんを補正
        float r = length(d);
        // 太陽の円盤とまぶしさ
        col += vec3(1.0, 0.96, 0.86) * smoothstep(0.045, 0.038, r) * 2.6;
        col += vec3(0.9, 0.92, 0.95) * exp(-r * 9.0) * 0.55;

        // 22 度ハロ: 半径がほぼ一定の環。内側が赤、外側が青
        float ringR = 0.335;
        float band = exp(-pow((r - ringR) / 0.020, 2.0));
        float hueMix = smoothstep(ringR - 0.022, ringR + 0.026, r);
        vec3 ringCol = mix(vec3(1.0, 0.42, 0.28), vec3(0.45, 0.65, 1.0), hueMix);
        // 環の内側は少し暗い(最小偏角より内側には光が来ない)
        float innerShade = smoothstep(ringR, ringR - 0.05, r) * 0.10;
        float breathe = 0.82 + 0.18 * sin(uTime * 1.047); // 6 秒周期
        col = col * (1.0 - innerShade * uOn) + ringCol * band * 0.85 * breathe * uOn;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export type HaloScene = {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  update(t: number, on: boolean): void;
};

export function createIceHalo(): HaloScene {
  const group = new THREE.Group();
  const material = createHaloSkyMaterial();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(11, 6.2), material);
  sky.position.set(0, 2.6, -4.2);
  group.add(sky);

  // 雪の丘
  const snow = new THREE.MeshStandardMaterial({ color: "#dfe7ee", roughness: 0.95 });
  for (const [x, y, z, sx, sy] of [
    [-2.6, -0.32, -2.2, 3.4, 0.62],
    [2.7, -0.38, -1.9, 3.0, 0.5],
    [0.2, -0.55, -1.2, 4.4, 0.55],
  ] as const) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), snow);
    hill.scale.set(sx, sy, 0.9);
    hill.position.set(x, y, z);
    hill.receiveShadow = true;
    group.add(hill);
  }
  // 松の影
  const pineMat = new THREE.MeshStandardMaterial({ color: "#1d2b26", roughness: 1 });
  const tree = (x: number, y: number, z: number, s: number): void => {
    const t = pine(s * 0.62, pineMat, pineMat, x * 3);
    t.position.set(x, y, z);
    group.add(t);
  };
  tree(-3.0, 0.16, -2.0, 1.25); tree(-2.25, 0.28, -2.15, 0.95);
  tree(-1.55, 0.2, -1.85, 1.45); tree(1.7, 0.14, -1.8, 1.1);
  tree(2.45, 0.24, -2.05, 1.35); tree(3.25, 0.1, -1.7, 0.9);

  return {
    group,
    material,
    update(t, on) {
      material.uniforms.uOn!.value = on ? 1 : 0;
      material.uniforms.uTime!.value = t;
    },
  };
}
