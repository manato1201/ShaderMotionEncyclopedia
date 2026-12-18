// 折り紙の折り畳み・剛体折り(Three.js)
// 展開図(十字のネット)の紙が、面自体は曲げずに折り線だけで回って
// 箱に組み上がり、また平らに畳まれる。面は剛体、変わるのは二面角だけ。
// off は箱のまま止まる。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 4;
export const PANEL = 0.92;

/** 折り角(度)。90=箱、0=平らな展開図。1 ループで開いて畳み直す */
export function foldAngleDeg(t: number, on: boolean): number {
  if (!on) return 90;
  return 45 + 45 * Math.cos(phase(t, LOOP) * TAU);
}

export function createFoldingBox() {
  const group = new THREE.Group();
  const paperCols = ["#e8e2d4", "#ff8f6b", "#3fd8c7", "#ffb056", "#9a8cff", "#ff6f91"];
  const mkPanel = (color: string) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(PANEL, 0.025, PANEL),
      new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide }),
    );
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  const base = mkPanel(paperCols[0]!);
  base.position.y = 0.02;
  group.add(base);

  // 4 方向の側面: 底面の辺を軸に回るヒンジ
  type Hinge = { pivot: THREE.Group; axis: "x" | "z"; sign: number };
  const hinges: Hinge[] = [];
  const dirs: { x: number; z: number; axis: "x" | "z"; sign: number }[] = [
    { x: 0, z: 1, axis: "x", sign: -1 },  // 手前
    { x: 0, z: -1, axis: "x", sign: 1 },  // 奥
    { x: 1, z: 0, axis: "z", sign: 1 },   // 右
    { x: -1, z: 0, axis: "z", sign: -1 }, // 左
  ];
  let topHinge: THREE.Group | null = null;
  dirs.forEach((d, i) => {
    const pivot = new THREE.Group();
    pivot.position.set(d.x * PANEL / 2, 0.03, d.z * PANEL / 2);
    const panel = mkPanel(paperCols[i + 1]!);
    panel.position.set(d.x * PANEL / 2, 0, d.z * PANEL / 2);
    pivot.add(panel);
    group.add(pivot);
    hinges.push({ pivot, axis: d.axis, sign: d.sign });
    if (i === 1) {
      // 蓋: 奥の側面の先端に付く二段ヒンジ
      topHinge = new THREE.Group();
      topHinge.position.set(0, 0, -PANEL);
      const lid = mkPanel(paperCols[5]!);
      lid.position.set(0, 0, -PANEL / 2);
      topHinge.add(lid);
      pivot.add(topHinge);
    }
  });

  return {
    group,
    update(t: number, on: boolean) {
      const fold = THREE.MathUtils.degToRad(foldAngleDeg(t, on));
      hinges.forEach((h) => {
        h.pivot.rotation[h.axis] = h.sign * fold;
      });
      if (topHinge) topHinge.rotation.x = fold;
      // 畳まれるほど少し持ち上げて見せる
      group.position.y = 0.55 + (1 - fold / (Math.PI / 2)) * 0.25;
      group.rotation.y = Math.sin(phase(t, LOOP) * TAU) * 0.4;
    },
  };
}
