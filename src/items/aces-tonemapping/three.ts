/* ACESトーンマッピング(Three.js)
   夕景の実景(太陽・色とりどりの発光球・柱・山影)を描画先へ描き、板のシェーダーで
   off=単純なクランプ(明部が硬く白飛び)/ on=ACES近似曲線(肩で滑らかに白へ抜ける)を掛ける。
   露出はループの中でゆっくり上下し、頭と尻で一致する。 */
import * as THREE from "three";

export const LOOP = 5;
const TAU = Math.PI * 2;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
/** 露出の倍率(ループで 1 往復) */
export const exposureAt = (t: number): number =>
  1.55 * Math.pow(2, 0.85 * Math.sin(phase(t) * TAU));

/** 板に貼る素材。tScene は HDR の実景、uOn でクランプと ACES を切り替える */
export function createAcesMaterial(sceneTexture: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: sceneTexture },
      uExposure: { value: 1.55 },
      uOn: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene;
      uniform float uExposure;
      uniform float uOn;
      varying vec2 vUv;
      // ACES フィルミック近似(Krzysztof Narkowicz)
      vec3 aces(vec3 x) {
        return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      }
      void main() {
        vec3 hdr = texture2D(tScene, vUv).rgb * uExposure;
        // off: 1.0 で切り捨てるだけなので、太陽の周りも鮮やかな色も平らな白に潰れる
        // on : 肩で緩やかに 1.0 へ近づき、明部の中の階調と色の寄りが残る
        vec3 c = mix(clamp(hdr, 0.0, 1.0), aces(hdr), uOn);
        // 仕上げ(ポスト)が線形として受けるので、表示意図の色を線形へ戻して渡す
        gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0);
      }
    `,
  });
}

export type AcesScene = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(t: number): void;
  dispose(): void;
};

/** 明部と鮮やかな色をたっぷり含む夕景。トーンマッピングの差が一番出る画にする */
export function createAcesScene(): AcesScene {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1024 / 640, 0.1, 60);
  camera.position.set(0, 1.15, 6.4);
  camera.lookAt(0, 1.05, 0);

  // 空: 上の藍から地平の橙へのグラデーション板
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 14),
    new THREE.ShaderMaterial({
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          vec3 top = vec3(0.05, 0.10, 0.34);
          vec3 mid = vec3(0.85, 0.32, 0.16);
          vec3 low = vec3(1.55, 0.72, 0.28);
          vec3 c = mix(low, mid, smoothstep(0.18, 0.52, vUv.y));
          c = mix(c, top, smoothstep(0.52, 0.95, vUv.y));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  sky.position.set(0, 3.4, -9);
  scene.add(sky);

  // 太陽: 強く発光する円盤。周りの空との階調が肩でどう抜けるかを見る主役
  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 64),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.2, 3.1, 1.5) }),
  );
  sun.position.set(-0.95, 1.95, -6);
  scene.add(sun);
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 64),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.5, 0.75, 0.3),
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  halo.position.set(-0.95, 1.95, -6.1);
  scene.add(halo);

  scene.add(new THREE.HemisphereLight(0xffd9b0, 0x1c2438, 0.9));
  const key = new THREE.DirectionalLight(0xffc890, 2.4);
  key.position.set(-4, 3, 4);
  scene.add(key);

  // 山影と地面
  const hillMat = new THREE.MeshStandardMaterial({ color: "#232a3d", roughness: 1 });
  for (const [x, y, z, sx, sy] of [
    [-3.4, -0.55, -4.5, 3.6, 1.15],
    [3.2, -0.7, -4.2, 3.0, 0.95],
    [0.4, -0.95, -3.4, 4.2, 0.8],
  ] as const) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), hillMat);
    hill.scale.set(sx, sy, 0.9);
    hill.position.set(x, y, z);
    scene.add(hill);
  }
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 12),
    new THREE.MeshStandardMaterial({ color: "#2b2f3a", roughness: 0.9 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, -1);
  scene.add(ground);

  // 白い柱の列: 明部の階調が残るかどうかが分かる
  const colMat = new THREE.MeshStandardMaterial({ color: "#f2ead9", roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.3, 24), colMat);
    col.position.set(1.15 + i * 0.62, 1.15, -1.7 - i * 0.22);
    scene.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.42), colMat);
    cap.position.set(col.position.x, 2.36, col.position.z);
    scene.add(cap);
  }

  // 鮮やかな発光球: ACES では白へ寄り、クランプでは色相が潰れて平らになる
  const orbs: THREE.Mesh[] = [];
  const orbCols = ["#ff2e4d", "#ff8a00", "#12d6c3", "#7a4dff", "#2e7bff"];
  orbCols.forEach((hex, i) => {
    const c = new THREE.Color(hex);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 40, 28),
      new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 2.6,
        roughness: 0.35,
      }),
    );
    orb.position.set(-2.7 + i * 0.86, 0.46, 0.35 - Math.abs(i - 2) * 0.18);
    scene.add(orb);
    orbs.push(orb);
  });

  return {
    scene,
    camera,
    update(t) {
      const a = phase(t) * TAU;
      orbs.forEach((orb, i) => {
        orb.position.y = 0.46 + Math.sin(a * 2 + i * (TAU / 5)) * 0.07;
      });
      halo.scale.setScalar(1 + Math.sin(a) * 0.05);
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
