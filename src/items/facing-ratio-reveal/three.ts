/* 正面から現れるディゾルブ=面の向きによる出現(Three.js)
   同じ胸像を3体並べ、出現の位相をずらして「実体→正面だけ→ほぼ不在」を
   一枚で見比べられるようにする。on では視線に正対する面(|dot(N,V)| が
   大きい面)から先に現れ、斜めの面・輪郭側が後から付いてくる。
   境目には発光の縁が走る。off は向きによらず全体が一様に薄く現れる。 */
import * as THREE from "three";

export const LOOP = 6;

export type FacingReveal = {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  state: { progress: number };
  update(t: number, on: boolean): void;
};

export function createFacingReveal(): FacingReveal {
  const group = new THREE.Group();
  const state = { progress: 0 };

  const makeMaterial = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 }, // 0=不在, 1=完全出現
      uOn: { value: 1 },
      uLightDir: { value: new THREE.Vector3(-0.45, 0.8, 0.55).normalize() },
    },
    transparent: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorld;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uProgress;
      uniform float uOn;
      uniform vec3 uLightDir;
      varying vec3 vNormal;
      varying vec3 vWorld;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorld);
        float facing = abs(dot(N, V)); // 1=正対, 0=輪郭側
        // on: 正対面ほど早く現れる。しきい値が 1.15→-0.15 と下がっていく
        float threshold = mix(1.15, -0.15, uProgress);
        float edge = smoothstep(threshold - 0.12, threshold + 0.02, facing);
        float alphaOn = edge;
        float alpha = mix(uProgress, alphaOn, uOn);
        if (alpha < 0.01) discard;
        float diff = max(dot(N, uLightDir), 0.0);
        vec3 base = vec3(0.52, 0.36, 0.20) * (0.32 + 1.05 * diff); // 青銅の像として読める色
        // 出現の境目だけ発光する縁(正対側から輪郭へ走る)
        float rim = (1.0 - abs(facing - threshold) / 0.12);
        rim = clamp(rim, 0.0, 1.0) * step(0.02, uProgress) * step(uProgress, 0.98);
        vec3 col = base + vec3(0.25, 0.95, 0.85) * rim * rim * 1.9 * uOn;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  // 同じ胸像を3体。位相をずらすことで出現の段階が並ぶ
  const materials: THREE.ShaderMaterial[] = [];
  const busts: THREE.Group[] = [];
  const stone = new THREE.MeshStandardMaterial({ color: "#33373f", roughness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const material = makeMaterial();
    materials.push(material);
    const bust = new THREE.Group();
    const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number,
      sx = 1, sy = 1, sz = 1): void => {
      const m = new THREE.Mesh(geo, material);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      bust.add(m);
    };
    add(new THREE.SphereGeometry(0.34, 48, 36), 0, 1.98, 0, 0.88, 1.14, 0.94); // 頭
    add(new THREE.SphereGeometry(0.17, 28, 20), 0, 2.3, -0.16);                 // 髪の結び
    add(new THREE.CylinderGeometry(0.12, 0.17, 0.36, 28), 0, 1.54, 0);          // 首
    add(new THREE.SphereGeometry(0.52, 48, 36), 0, 1.16, 0, 1.42, 0.8, 0.8);    // 肩
    add(new THREE.CylinderGeometry(0.44, 0.3, 0.66, 40), 0, 0.8, 0, 1.18, 1, 0.78); // 胸
    add(new THREE.SphereGeometry(0.13, 24, 18), 0, 1.94, 0.29, 0.38, 0.85, 0.55); // 鼻
    bust.scale.setScalar(0.84);
    bust.position.set((i - 1) * 1.62, 0.5, 0);
    group.add(bust);
    busts.push(bust);
    // 台座(こちらは常に見えている)
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.52, 40), stone);
    pedestal.position.set((i - 1) * 1.62, 0.26, 0);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    group.add(pedestal);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.51, 0.013, 10, 64),
      new THREE.MeshStandardMaterial({
        color: "#0c0e11", emissive: "#3fd8c7", emissiveIntensity: 1.4, roughness: 0.6,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set((i - 1) * 1.62, 0.525, 0);
    group.add(ring);
  }

  return {
    group,
    material: materials[1]!,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const smooth = (a: number, b: number, x: number): number => {
        const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return u * u * (3 - 2 * u);
      };
      // 出現(0〜0.42)→保持→消失(0.62〜1)。3体は位相を0.13ずつ遅らせる
      const progressAt = (p: number): number => {
        const q = ((p % 1) + 1) % 1;
        return smooth(0.04, 0.42, q) * (1 - smooth(0.62, 0.98, q));
      };
      materials.forEach((material, i) => {
        material.uniforms.uProgress!.value = progressAt(ph - i * 0.13);
        material.uniforms.uOn!.value = on ? 1 : 0;
      });
      state.progress = progressAt(ph - 0.13);
      // ゆっくり首を振る。出現の順序が視点側に残ることが分かる
      busts.forEach((bust) => { bust.rotation.y = Math.sin(ph * Math.PI * 2) * 0.22; });
    },
  };
}
