/* すりガラスのぼけた透過(Three.js)
   窓の向こうの色とりどりの景色(発光球・柱・人影)を描画先へ描き、ガラスの板で
   受け取る。on では粗い屈折で像がぼけて溶け、明るさと色だけが残る。
   off は透明なガラスで向こうがはっきり見える。粗さはループで往復する。 */
import * as THREE from "three";

export const LOOP = 5;

export function createFrostedMaterial(sceneTexture: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: sceneTexture },
      uOn: { value: 1 },
      uRoughness: { value: 0.65 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene;
      uniform float uOn;
      uniform float uRoughness; // 0=透明, 1=強くすりガラス
      varying vec2 vUv;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      void main() {
        // 粗さに応じた円盤状のぼかし(微小面ごとに屈折方向がばらつく近似)
        float radius = uRoughness * uOn * 0.045;
        vec3 acc = vec3(0.0);
        float wsum = 0.0;
        for (int i = 0; i < 32; i++) {
          float fi = float(i) + 0.5;
          float r = sqrt(fi / 32.0) * radius;
          float a = fi * 2.39996 + hash(vUv * 400.0) * 6.28318;
          vec2 off = vec2(cos(a), sin(a) * 0.62) * r;
          float w = 1.0 - fi / 40.0;
          acc += texture2D(tScene, clamp(vUv + off, 0.001, 0.999)).rgb * w;
          wsum += w;
        }
        vec3 col = acc / wsum;
        // すりガラスの白い霞
        col = mix(col, vec3(0.92, 0.95, 0.97), uRoughness * uOn * 0.18);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export type FrostedScene = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(t: number): void;
  dispose(): void;
};

/** ガラスの向こうの景色: 色とりどりの発光球・柱・人影・格子 */
export function createFrostedScene(): FrostedScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#1a2233");
  const camera = new THREE.PerspectiveCamera(44, 1024 / 640, 0.1, 60);
  camera.position.set(0, 1.3, 6.0);
  camera.lookAt(0, 1.25, 0);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x222222, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 4);
  scene.add(key);

  const white = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.45 });
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.0, 26), white);
    col.position.set(i * 1.25, 1.5, -1.9);
    scene.add(col);
  }
  const orbs: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
  const orbCols = ["#ff2e4d", "#ff8a00", "#12d6c3", "#7a4dff", "#2e7bff", "#ffd23d"];
  orbCols.forEach((hex, i) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 40, 28),
      new THREE.MeshStandardMaterial({
        color: hex, emissive: hex, emissiveIntensity: 1.25, roughness: 0.3,
      }),
    );
    const x = -2.4 + i * 0.96;
    const y = 0.85 + (i % 2) * 0.95;
    orb.position.set(x, y, -0.6 - (i % 3) * 0.3);
    scene.add(orb);
    orbs.push({ mesh: orb, baseY: y, phase: i * 1.05 });
  });
  // 人影(向こう側に立つ人)
  const silMat = new THREE.MeshStandardMaterial({ color: "#101216", roughness: 1 });
  const figure = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.6, 8, 22), silMat);
  torso.position.y = 1.02;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 26, 18), silMat);
  head.position.y = 1.66;
  figure.add(torso, head);
  for (const sx of [-0.12, 0.12]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.52, 8, 16), silMat);
    leg.position.set(sx, 0.38, 0);
    figure.add(leg);
  }
  figure.position.set(1.15, 0, 0.35);
  scene.add(figure);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshStandardMaterial({ color: "#2b3140", roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -1);
  scene.add(floor);

  return {
    scene,
    camera,
    update(t) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const a = ph * Math.PI * 2;
      for (const o of orbs) {
        o.mesh.position.y = o.baseY + Math.sin(a * 2 + o.phase) * 0.12;
      }
      figure.position.x = 1.15 + Math.sin(a) * 0.55;
      figure.rotation.y = Math.cos(a) > 0 ? 0.5 : -0.5;
    },
    dispose() {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          (mesh.material as THREE.Material).dispose();
        }
      });
    },
  };
}
