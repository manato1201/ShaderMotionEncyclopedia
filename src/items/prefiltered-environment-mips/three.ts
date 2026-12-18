// 粗さでぼける環境反射・プリフィルタ(Three.js)
// 粗さの違う金属球が 5 個並ぶ。粗い面ほど環境を広く平均するので、
// 事前にぼかしたミップ段を選ぶことで映り込みが正しくぼける。
// off は粗さによらず最も鋭い段(ミップ 0)だけを引くため、
// 粗い球でも窓の形がくっきり映ってしまう。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 6;
export const ROUGHNESS = [0.05, 0.2, 0.4, 0.65, 0.9];
/** 粗さ → 参照するミップ段(0..8) */
export const mipLevel = (roughness: number): number => Math.round(roughness * 8);

export function createRoughnessSpheres() {
  const group = new THREE.Group();
  const spheres: THREE.Mesh[] = [];
  const mats: THREE.MeshStandardMaterial[] = [];
  ROUGHNESS.forEach((rough, i) => {
    const x = (i - 2) * 1.18;
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.42, 0.72, 36),
      new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.85 }),
    );
    stand.position.set(x, 0.36, 0);
    stand.castShadow = stand.receiveShadow = true;
    group.add(stand);
    const mat = new THREE.MeshStandardMaterial({
      color: "#d8dde3", roughness: rough, metalness: 1, envMapIntensity: 1.35,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.46, 56, 40), mat);
    sphere.position.set(x, 1.2, 0);
    sphere.castShadow = true;
    group.add(sphere);
    spheres.push(sphere);
    mats.push(mat);
  });

  // 映り込みの元になる窓と色パネル(背後と左右)
  const panel = (w: number, h: number, color: string, intensity: number) =>
    new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
      color: "#16181c", emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 1,
    }));
  const win = panel(4.6, 2.2, "#cfe4ff", 1.1);
  win.position.set(0, 2.1, -3.4);
  group.add(win);
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.2, 0.05),
      new THREE.MeshStandardMaterial({ color: "#1c1f24", roughness: 0.9 }));
    bar.position.set(-1.84 + i * 0.92, 2.1, -3.36);
    group.add(bar);
  }
  const warm = panel(1.4, 2.6, "#ffb056", 1.6);
  warm.position.set(-3.6, 1.7, -0.6);
  warm.rotation.y = Math.PI / 2.6;
  group.add(warm);
  const cool = panel(1.4, 2.6, "#3fd8c7", 1.3);
  cool.position.set(3.6, 1.7, -0.6);
  cool.rotation.y = -Math.PI / 2.6;
  group.add(cool);

  // 球の上を弧を描いて動く光の棒(ハイライトのぼけ比べ)
  const barLight = new THREE.PointLight("#ffffff", 20, 0, 2);
  group.add(barLight);
  const barMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.045, 2.6, 6, 16),
    new THREE.MeshStandardMaterial({
      color: "#16181c", emissive: new THREE.Color("#ffffff"), emissiveIntensity: 3.2, roughness: 0.5,
    }),
  );
  barMesh.rotation.z = Math.PI / 2;
  group.add(barMesh);

  return {
    group,
    update(t: number, on: boolean) {
      mats.forEach((mat, i) => {
        mat.roughness = on ? ROUGHNESS[i]! : 0.05;
      });
      const a = phase(t, LOOP) * TAU;
      const x = Math.sin(a) * 2.6;
      barLight.position.set(x, 3.1, 1.6);
      barMesh.position.set(x, 3.1, 1.6);
    },
  };
}
