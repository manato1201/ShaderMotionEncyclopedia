/* レンズの色収差(Three.js)
   柱と発光球のある実景を描画先へ描き、板のシェーダーで画面中心からの距離に比例して
   赤と青を逆向きにずらす(倍率色収差)。中心ではにじまず、周辺の輪郭ほど色の縁が太い。
   off はずらしなし。強さはループでゆっくり往復する。 */
import * as THREE from "three";

export const LOOP = 5;

export function createChromaticMaterial(sceneTexture: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: sceneTexture },
      uOn: { value: 1 },
      uAmount: { value: 0.012 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene;
      uniform float uOn;
      uniform float uAmount; // 周辺でのずれ(画面幅に対する割合)
      varying vec2 vUv;
      void main() {
        vec2 d = vUv - 0.5;
        // 中心で 0、周辺で最大になる放射状のずれ
        vec2 shift = d * uAmount * uOn * 2.0;
        vec3 c;
        c.r = texture2D(tScene, vUv + shift).r;
        c.g = texture2D(tScene, vUv).g;
        c.b = texture2D(tScene, vUv - shift).b;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
}

export type ChromaticScene = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(t: number): void;
  dispose(): void;
};

/** 白黒の強い輪郭が画面の周辺まで届く実景(柱の列・格子・発光球) */
export function createChromaticScene(): ChromaticScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#10141c");
  const camera = new THREE.PerspectiveCamera(44, 1024 / 640, 0.1, 60);
  camera.position.set(0, 1.35, 6.2);
  camera.lookAt(0, 1.25, 0);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x222222, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(3, 5, 4);
  scene.add(key);

  const white = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: "#23262d", roughness: 0.8 });
  // 柱の列(左右の周辺まで)
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.1, 28), white);
    col.position.set(i * 1.05, 1.55, -1.6 - Math.abs(i) * 0.25);
    scene.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), dark);
    cap.position.set(col.position.x, 3.17, col.position.z);
    scene.add(cap);
  }
  // 床の市松(手前ほど大きい輪郭)
  const tileGeo = new THREE.BoxGeometry(0.62, 0.04, 0.62);
  for (let ix = -5; ix <= 5; ix++) {
    for (let iz = 0; iz < 5; iz++) {
      const tile = new THREE.Mesh(tileGeo, (ix + iz) % 2 === 0 ? white : dark);
      tile.position.set(ix * 0.64, 0.02, 1.6 - iz * 0.64);
      scene.add(tile);
    }
  }
  // 四隅と中心の発光球
  const orbs: THREE.Mesh[] = [];
  const spots: [number, number, string][] = [
    [-2.9, 2.75, "#ff6f61"], [2.9, 2.75, "#38bdf8"],
    [-2.9, 0.55, "#3fd8c7"], [2.9, 0.55, "#ffb056"], [0, 1.7, "#f4f1ea"],
  ];
  for (const [x, y, hex] of spots) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 40, 28),
      new THREE.MeshStandardMaterial({
        color: hex, emissive: hex, emissiveIntensity: 1.15, roughness: 0.3,
      }),
    );
    orb.position.set(x, y, -0.5);
    scene.add(orb);
    orbs.push(orb);
  }
  return {
    scene,
    camera,
    update(t) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const a = ph * Math.PI * 2;
      orbs.forEach((orb, i) => {
        orb.position.y = spots[i]![1] + Math.sin(a + i * 1.26) * 0.09;
      });
      camera.position.x = Math.sin(a) * 0.35;
      camera.lookAt(0, 1.25, 0);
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
