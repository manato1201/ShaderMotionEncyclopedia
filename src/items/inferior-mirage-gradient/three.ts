/* 下位蜃気楼(路面の水たまり)(Three.js)
   地表近くの屈折率勾配で光線が上へ曲がり、空が路面に映る下位蜃気楼の芯。地平線より下で空色を鏡像サンプルし、かすめ角で強める。
   update(t, on) の t は秒、on=false が比較の off。ループ 8s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type InferiorMirageGradient = { group: THREE.Group; update(t: number, on: boolean): void };

export function createInferiorMirageGradient(): InferiorMirageGradient {
  const group = new THREE.Group();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7),
    new THREE.MeshStandardMaterial({ color: "#3a3f4a", roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.z = -1.5;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(8, 3),
    new THREE.MeshBasicMaterial({ color: "#8ecae6" }));
  sky.position.set(0, 1.5, -5);
  // 路面の先に映る空の鏡像。かすめ角(遠く)ほど濃くする
  const mirage = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.6),
    new THREE.MeshBasicMaterial({ color: "#bfe3f5", transparent: true, opacity: 0.75 }));
  mirage.rotation.x = -Math.PI / 2; mirage.position.set(0, 0.02, -3.4);
  group.add(road, sky, mirage);
  return { group, update(t, on) {
    const ph = phase(t);
    const wobble = Math.sin(ph * TAU * 2) * 0.05; // 熱の揺らぎ
    mirage.position.x = wobble;
    (mirage.material as THREE.MeshBasicMaterial).opacity = on ? 0.65 + 0.2 * Math.sin(ph * TAU * 3) : 0;
  } };
}
