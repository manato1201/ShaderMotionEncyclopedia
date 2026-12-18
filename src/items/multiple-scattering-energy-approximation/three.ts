/* 雲の影側が真っ暗にならない多重散乱(Three.js)
   夕日の当たる雲の塊。雲の中では光が何度も散って回り込むため、影側も柔らかく
   明るい。on では回り込みの光を足して影側を持ち上げ、off は単一散乱だけの
   真っ暗な影側になる。雲はゆっくり流れて形を変える。 */
import * as THREE from "three";

export const LOOP = 4;

export type CloudScene = {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  update(t: number, on: boolean): void;
};

function cloudMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOn: { value: 1 },
      uLightDir: { value: new THREE.Vector3(-0.72, 0.38, 0.45).normalize() },
    },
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
      uniform float uOn;
      uniform vec3 uLightDir;
      varying vec3 vNormal;
      varying vec3 vWorld;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorld);
        float ndl = dot(N, uLightDir);
        // 直接光(単一散乱): 影側はほぼ真っ暗になる
        float direct = clamp(ndl, 0.0, 1.0);
        vec3 sunCol = vec3(1.25, 0.62, 0.34);
        vec3 col = sunCol * direct * 1.15;
        col += vec3(0.10, 0.12, 0.22) * (0.5 + 0.5 * N.y); // 空の環境光(弱い)
        // 多重散乱の近似: 雲内部を回り込んだ光が影側と下側を持ち上げる。
        // 太陽に背を向けた面ほど、また厚みの薄い縁ほど回り込みが効く
        float wrap = clamp((ndl + 0.85) / 1.85, 0.0, 1.0);
        float edge = pow(1.0 - abs(dot(N, V)), 1.6);
        vec3 bounce = mix(vec3(0.34, 0.30, 0.42), vec3(0.95, 0.55, 0.38), wrap);
        col += bounce * (0.38 + 0.55 * edge) * uOn;
        // 銀の縁(太陽側の輪郭)
        float silver = pow(edge, 2.2) * clamp(ndl + 0.35, 0.0, 1.0);
        col += vec3(1.1, 0.72, 0.45) * silver * 0.8;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createMultipleScatteringCloud(): CloudScene {
  const group = new THREE.Group();
  const material = cloudMaterial();

  // 夕空の板
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 7),
    new THREE.ShaderMaterial({
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          vec3 col = mix(vec3(0.98, 0.52, 0.30), vec3(0.22, 0.28, 0.52), smoothstep(0.12, 0.9, vUv.y));
          float sun = exp(-length((vUv - vec2(0.16, 0.42)) * vec2(1.86, 1.0)) * 5.5);
          col += vec3(1.0, 0.62, 0.32) * sun * 0.9;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  sky.position.set(0, 2.7, -4.6);
  group.add(sky);

  // 雲の塊: 大小の球を重ねた積雲。底は平らに、頂は盛り上げる
  const cloud = new THREE.Group();
  const puffs: { mesh: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
  const spots: [number, number, number, number][] = [
    [-1.55, 1.72, 0, 0.62], [-0.95, 1.95, 0.15, 0.8], [-0.25, 2.18, -0.1, 0.95],
    [0.5, 2.05, 0.12, 0.85], [1.2, 1.85, -0.05, 0.72], [1.75, 1.68, 0.1, 0.55],
    [-1.15, 1.5, 0.35, 0.55], [-0.35, 1.55, 0.4, 0.68], [0.45, 1.52, 0.38, 0.62],
    [1.15, 1.48, 0.3, 0.5], [0.05, 2.55, -0.15, 0.62], [-0.7, 2.42, 0.05, 0.58],
    [0.85, 2.38, -0.1, 0.55], [-1.85, 1.45, -0.2, 0.42], [2.05, 1.42, -0.15, 0.4],
  ];
  spots.forEach(([x, y, z, r], i) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 44, 32), material);
    mesh.position.set(x, y, z);
    mesh.scale.y = 0.82;
    cloud.add(mesh);
    puffs.push({ mesh, base: new THREE.Vector3(x, y, z), phase: i * 1.37 });
  });
  group.add(cloud);

  // 海面の帯
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 3.4),
    new THREE.MeshStandardMaterial({ color: "#274b63", roughness: 0.3 }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, 0.02, -1.2);
  sea.receiveShadow = true;
  group.add(sea);

  return {
    group,
    material,
    update(t, on) {
      material.uniforms.uOn!.value = on ? 1 : 0;
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const a = ph * Math.PI * 2;
      // 雲がゆっくり流れて戻り、各玉が呼吸するように膨らむ
      cloud.position.x = Math.sin(a) * 0.22;
      for (const p of puffs) {
        const s = 1 + Math.sin(a * 2 + p.phase) * 0.035;
        p.mesh.scale.set(s, 0.82 * s, s);
        p.mesh.position.y = p.base.y + Math.sin(a + p.phase) * 0.03;
      }
    },
  };
}
