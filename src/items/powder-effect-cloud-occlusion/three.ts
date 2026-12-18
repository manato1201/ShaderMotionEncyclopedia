/* 雲の縁が暗くなるパウダー効果(Three.js)
   太陽を背にした積雲。光が雲に入った直後の領域では、散乱して戻ってくる光が
   少ないため輪郭付近が暗くなる(パウダー効果)。on では太陽と反対側の縁と
   薄い尾の部分が濃い青灰色に落ち、暖かく明るい中心部や太陽側の銀の縁との
   対比で立体感が出る。off では縁まで一様に明るく平らな白い塊に見える。 */
import * as THREE from "three";

export const LOOP = 8;

export type PowderCloud = {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  update(t: number, on: boolean): void;
};

function cloudMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOn: { value: 1 },
      uPowder: { value: 1.0 },
      uLightDir: { value: new THREE.Vector3(-0.38, 0.52, -0.76).normalize() },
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
      uniform float uPowder;
      uniform vec3 uLightDir;
      varying vec3 vNormal;
      varying vec3 vWorld;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorld);
        vec3 L = normalize(uLightDir);
        float ndl = dot(N, uLightDir);
        // 雲らしい柔らかい陰影(回り込みのある拡散)。中心部は暖かく明るい
        float wrap = clamp((ndl + 0.65) / 1.65, 0.0, 1.0);
        vec3 col = mix(vec3(0.10, 0.16, 0.32), vec3(1.25, 1.12, 0.95), wrap);
        // 逆光の透過: 太陽を背にした中心ほど暖かく明るい
        float through = pow(max(dot(-V, L), 0.0), 2.0);
        col += vec3(0.85, 0.55, 0.25) * through;
        // パウダー効果: 厚みが薄く見える縁(視線と面が平行に近い所)ほど、
        // 光が入ってすぐ散り、戻る光が少ないので暗くなる。縁の帯は広く取り、
        // 太陽と反対側(右・下)の縁ほど濃い青灰色へ落として、明るい中心部と
        // の対比を一目で分かるようにする
        float rim = pow(1.0 - abs(dot(N, V)), 0.28);
        vec2 sunXY = normalize(L.xy);
        float away = clamp(0.5 - 0.5 * dot(normalize(N.xy + vec2(1e-4)), sunXY), 0.0, 1.0);
        float powder = rim * (0.65 + 0.35 * away);
        col = mix(col, vec3(0.0, 0.0, 0.01), powder * uPowder * uOn * 0.98);
        // 太陽側の縁だけは銀の縁(シルバーライニング)として暖かく光る
        float silver = pow(1.0 - abs(dot(N, V)), 2.4) * (1.0 - away);
        col += vec3(0.85, 0.62, 0.34) * silver * uOn * 0.8;
        // 底の影
        col *= 0.78 + 0.22 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createPowderCloud(): PowderCloud {
  const group = new THREE.Group();
  const material = cloudMaterial();

  // 昼の空
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 7),
    new THREE.ShaderMaterial({
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          vec3 col = mix(vec3(0.03, 0.12, 0.34), vec3(0.005, 0.03, 0.16), smoothstep(0.1, 0.95, vUv.y));
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  sky.position.set(0, 2.7, -4.6);
  group.add(sky);
  // 雲の背後の太陽(逆光の出どころ)。縁の暗さと中心の明るさの対比を作る
  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 48),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.4), fog: false }),
  );
  sun.position.set(-2.05, 3.3, -3.4);   // 雲の左縁から覗く太陽
  group.add(sun);
  const sunHalo = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 48),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.2, 0.95, 0.6), transparent: true, opacity: 0.25,
      depthWrite: false, fog: false,
    }),
  );
  sunHalo.position.set(-2.05, 3.3, -3.5);
  group.add(sunHalo);

  // 積雲の塊
  const cloud = new THREE.Group();
  const puffs: { mesh: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
  const spots: [number, number, number, number][] = [
    [-1.3, 1.85, 0, 0.68], [-0.62, 2.12, 0.12, 0.9], [0.08, 2.34, -0.08, 1.02],
    [0.82, 2.14, 0.1, 0.84], [1.42, 1.92, -0.02, 0.6], [1.92, 1.72, -0.1, 0.4],
    [-0.92, 1.58, 0.38, 0.56], [-0.12, 1.62, 0.45, 0.7], [0.66, 1.6, 0.4, 0.6],
    [1.3, 1.52, 0.25, 0.42],
    [-0.05, 2.82, -0.12, 0.62], [-0.68, 2.62, 0.02, 0.58], [0.62, 2.6, -0.05, 0.54],
    [-1.72, 1.56, -0.18, 0.44],
  ];
  spots.forEach(([x, y, z, r], i) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 44, 32), material);
    mesh.position.set(x, y, z);
    mesh.scale.y = 0.84;
    cloud.add(mesh);
    puffs.push({ mesh, base: new THREE.Vector3(x, y, z), phase: i * 1.13 });
  });
  group.add(cloud);

  // 緑の丘(雲の影が落ちる地面)
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24),
    new THREE.MeshStandardMaterial({ color: "#1d3a26", roughness: 1 }),
  );
  hill.scale.set(5.2, 0.75, 1.6);
  hill.position.set(0, -0.62, -1.4);
  hill.receiveShadow = true;
  group.add(hill);

  return {
    group,
    material,
    update(t, on) {
      material.uniforms.uOn!.value = on ? 1 : 0;
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const a = ph * Math.PI * 2;
      cloud.position.x = Math.sin(a) * 0.26;
      cloud.position.y = Math.sin(a * 2) * 0.05;
      for (const p of puffs) {
        const s = 1 + Math.sin(a * 2 + p.phase) * 0.03;
        p.mesh.scale.set(s, 0.84 * s, s);
      }
    },
  };
}
