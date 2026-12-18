// 細分割曲面 Catmull-Clark(Three.js)
// 粗い制御ケージ(先細りの箱)を実際に細分割する。面点・辺点・頂点更新の
// 規則そのままで 3 段階まで割り、角が丸まって滑らかな曲面へ近づく。
// off は制御ケージのまま。on は 1 秒ごとに段階が進む。
import * as THREE from "three";
import { phase } from "../../kit/math";

export const LOOP = 4;
export const MAX_LEVEL = 3;

type Mesh = { verts: THREE.Vector3[]; faces: number[][] };

/** 先細りの箱ケージ(8 頂点・6 面)。車体や石の素体のような形 */
function cage(): Mesh {
  const v: [number, number, number][] = [
    [-1.15, -0.62, -0.72], [1.15, -0.62, -0.72], [1.15, -0.62, 0.72], [-1.15, -0.62, 0.72],
    [-1.0, 0.68, -0.6], [0.78, 0.34, -0.52], [0.78, 0.34, 0.52], [-1.0, 0.68, 0.6],
  ];
  return {
    verts: v.map((p) => new THREE.Vector3(...p)),
    faces: [
      [0, 3, 2, 1], // 底
      [4, 5, 6, 7], // 天
      [0, 1, 5, 4], // 奥
      [3, 7, 6, 2], // 手前
      [0, 4, 7, 3], // 左
      [1, 2, 6, 5], // 右(先細り)
    ],
  };
}

/** Catmull-Clark 細分割を 1 段階 */
export function subdivide(m: Mesh): Mesh {
  const facePts = m.faces.map((f) => {
    const c = new THREE.Vector3();
    f.forEach((i) => c.add(m.verts[i]!));
    return c.multiplyScalar(1 / f.length);
  });
  const edgeKey = (a: number, b: number) => (a < b ? `${a}_${b}` : `${b}_${a}`);
  const edgeFaces = new Map<string, number[]>();
  const vertFaces = m.verts.map(() => [] as number[]);
  const vertEdges = m.verts.map(() => new Set<string>());
  m.faces.forEach((f, fi) => {
    f.forEach((vi, k) => {
      vertFaces[vi]!.push(fi);
      const key = edgeKey(vi, f[(k + 1) % f.length]!);
      vertEdges[vi]!.add(key);
      const arr = edgeFaces.get(key) ?? [];
      arr.push(fi);
      edgeFaces.set(key, arr);
    });
  });
  const edgePts = new Map<string, THREE.Vector3>();
  for (const [key, fis] of edgeFaces) {
    const [a, b] = key.split("_").map(Number) as [number, number];
    const p = m.verts[a]!.clone().add(m.verts[b]!);
    fis.forEach((fi) => p.add(facePts[fi]!));
    edgePts.set(key, p.multiplyScalar(1 / (2 + fis.length)));
  }
  const newVerts = m.verts.map((p, vi) => {
    const n = vertFaces[vi]!.length;
    const fAvg = new THREE.Vector3();
    vertFaces[vi]!.forEach((fi) => fAvg.add(facePts[fi]!));
    fAvg.multiplyScalar(1 / n);
    const rAvg = new THREE.Vector3();
    vertEdges[vi]!.forEach((key) => {
      const [a, b] = key.split("_").map(Number) as [number, number];
      rAvg.add(m.verts[a]!.clone().add(m.verts[b]!).multiplyScalar(0.5));
    });
    rAvg.multiplyScalar(1 / vertEdges[vi]!.size);
    // (F + 2R + (n-3)P) / n
    return fAvg.add(rAvg.multiplyScalar(2)).add(p.clone().multiplyScalar(n - 3)).multiplyScalar(1 / n);
  });
  const verts: THREE.Vector3[] = [...newVerts];
  const faceIdx = facePts.map((p) => verts.push(p) - 1);
  const edgeIdx = new Map<string, number>();
  for (const [key, p] of edgePts) edgeIdx.set(key, verts.push(p) - 1);
  const faces: number[][] = [];
  m.faces.forEach((f, fi) => {
    f.forEach((vi, k) => {
      const prev = f[(k + f.length - 1) % f.length]!;
      const next = f[(k + 1) % f.length]!;
      faces.push([vi, edgeIdx.get(edgeKey(vi, next))!, faceIdx[fi]!, edgeIdx.get(edgeKey(prev, vi))!]);
    });
  });
  return { verts, faces };
}

function toGeometry(m: Mesh): THREE.BufferGeometry {
  const idx: number[] = [];
  m.faces.forEach((f) => idx.push(f[0]!, f[1]!, f[2]!, f[0]!, f[2]!, f[3]!));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(m.verts.flatMap((v) => [v.x, v.y, v.z]), 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export type SubdivState = { level: number; faces: number; verts: number };
export function subdivState(t: number, on: boolean): SubdivState {
  const level = on ? Math.min(MAX_LEVEL, Math.floor(phase(t, LOOP) * LOOP)) : 0;
  return { level, faces: 6 * Math.pow(4, level), verts: [8, 26, 98, 386][level]! };
}

export function createSubdividedStone() {
  const group = new THREE.Group();
  const levels: Mesh[] = [cage()];
  for (let i = 0; i < MAX_LEVEL; i++) levels.push(subdivide(levels[i]!));
  const meshes = levels.map((m, i) => {
    const mesh = new THREE.Mesh(
      toGeometry(m),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? "#9a8cff" : "#3f8fb5", roughness: 0.42, metalness: 0.05,
        flatShading: i < 2,
      }),
    );
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.visible = i === 0;
    group.add(mesh);
    return mesh;
  });
  // 制御ケージの辺と頂点(段階が進むと薄れる)
  const cageEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(toGeometry(levels[0]!)),
    new THREE.LineBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.95 }),
  );
  group.add(cageEdges);
  const cagePts = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(levels[0]!.verts),
    new THREE.PointsMaterial({ color: "#ffb056", size: 0.055 }),
  );
  group.add(cagePts);

  return {
    group,
    update(t: number, on: boolean) {
      const { level } = subdivState(t, on);
      meshes.forEach((m, i) => (m.visible = i === level));
      const cageAlpha = level === 0 ? 0.95 : level === 1 ? 0.45 : 0.14;
      (cageEdges.material as THREE.LineBasicMaterial).opacity = cageAlpha;
      cagePts.visible = level <= 1;
      group.rotation.y = Math.sin(phase(t, LOOP) * Math.PI * 2) * 0.35;
    },
  };
}
