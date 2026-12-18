/* 枝分かれする樹木(空間占拠)。枝先が樹冠の空きへ向かって伸び、
   誘引点の近くを通ると枝分かれして、自然な樹形へ育っていく。
   off はまっすぐな幹と数本の枝だけの、のっぺりした木になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, rng, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;

type Segment = { from: THREE.Vector3; to: THREE.Vector3; order: number; radius: number };

/** 空間占拠法: 誘引点へ向かって枝を伸ばし、近づいた点を消していく */
function colonize(): Segment[] {
  const rand = rng(2024);
  const attractors: THREE.Vector3[] = [];
  for (let i = 0; i < 260; i++) {
    // 樹冠の楕円体の中に誘引点を散らす
    const u = rand() * TAU;
    const v = Math.acos(2 * rand() - 1);
    const r = Math.cbrt(rand());
    attractors.push(new THREE.Vector3(
      Math.sin(v) * Math.cos(u) * r * 1.85,
      2.85 + Math.cos(v) * r * 1.25,
      Math.sin(v) * Math.sin(u) * r * 1.35,
    ));
  }
  type Node = { pos: THREE.Vector3; parent: number; order: number };
  const nodes: Node[] = [{ pos: new THREE.Vector3(0, 0, 0), parent: -1, order: 0 }];
  // 幹を樹冠の下まで伸ばす
  for (let i = 1; i <= 7; i++) {
    nodes.push({
      pos: new THREE.Vector3((rand() - 0.5) * 0.06, i * 0.27, (rand() - 0.5) * 0.06),
      parent: i - 1,
      order: i,
    });
  }
  const STEP = 0.21;
  const KILL = 0.24;
  const REACH = 1.15;
  let alive = attractors;
  for (let iter = 0; iter < 90 && alive.length > 0; iter++) {
    // 各誘引点に一番近い枝先へ、伸びる向きを集める
    const growth = new Map<number, THREE.Vector3>();
    const nextAlive: THREE.Vector3[] = [];
    for (const p of alive) {
      let best = -1;
      let bestDist = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        const d = nodes[i]!.pos.distanceTo(p);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      if (bestDist < KILL) continue; // 届いた点は消える
      nextAlive.push(p);
      if (bestDist < REACH && best >= 0) {
        const dir = p.clone().sub(nodes[best]!.pos).normalize();
        const acc = growth.get(best) ?? new THREE.Vector3();
        acc.add(dir);
        growth.set(best, acc);
      }
    }
    alive = nextAlive;
    if (growth.size === 0) break;
    for (const [parentIdx, acc] of growth) {
      const parent = nodes[parentIdx]!;
      const dir = acc.normalize();
      dir.y += 0.12; // わずかに上へ
      dir.normalize();
      nodes.push({
        pos: parent.pos.clone().addScaledVector(dir, STEP),
        parent: parentIdx,
        order: parent.order + 1,
      });
    }
  }
  // 子の数から枝の太さを決める
  const childCount = new Array(nodes.length).fill(0) as number[];
  for (const n of nodes) if (n.parent >= 0) childCount[n.parent]!++;
  const subtree = new Array(nodes.length).fill(1) as number[];
  for (let i = nodes.length - 1; i > 0; i--) {
    const p = nodes[i]!.parent;
    if (p >= 0) subtree[p]! += subtree[i]!;
  }
  const segments: Segment[] = [];
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i]!;
    segments.push({
      from: nodes[n.parent]!.pos.clone(),
      to: n.pos.clone(),
      order: n.order,
      radius: 0.016 + Math.min(0.11, Math.sqrt(subtree[i]!) * 0.0085),
    });
  }
  return segments;
}

const demo: Demo = {
  id: "space-colonization-branching",
  still: 4.6,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -40, keyElevation: 44, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 2.1, 0),
    });
    // 丘と草地、周りの低木
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), S.mat.matte("#4e7a3d"));
    hill.scale.set(5.2, 0.85, 3.4);
    hill.position.y = -0.78;
    hill.receiveShadow = true;
    S.scene.add(hill);
    const bushRand = rng(61);
    for (let i = 0; i < 10; i++) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32 + bushRand() * 0.25, 16, 12), S.mat.ceramic("#3d6e4a"));
      const a = bushRand() * TAU;
      const r = 2.3 + bushRand() * 1.8;
      bush.position.set(Math.cos(a) * r, 0.22, Math.sin(a) * r * 0.65 - 0.4);
      bush.scale.y = 0.75;
      bush.castShadow = true;
      S.scene.add(bush);
    }
    const segments = colonize();
    const maxOrder = Math.max(...segments.map((s) => s.order));
    const barkMat = S.mat.matte("#5d4630");
    const branchMeshes: { mesh: THREE.Mesh; seg: Segment }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (const seg of segments) {
      const len = seg.from.distanceTo(seg.to);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(seg.radius * 0.78, seg.radius, len, 7), barkMat);
      mesh.position.copy(seg.from).add(seg.to).multiplyScalar(0.5);
      const dir = seg.to.clone().sub(seg.from).normalize();
      mesh.quaternion.setFromUnitVectors(up, dir);
      mesh.castShadow = true;
      branchMeshes.push({ mesh, seg });
      S.scene.add(mesh);
    }
    // 葉: 枝先の近くに付く
    const leafRand = rng(71);
    const leafTips = segments.filter((s) => s.order > maxOrder * 0.45);
    const leaves = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      S.mat.ceramic("#4e8a3d"),
      leafTips.length,
    );
    S.track(leaves); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    leaves.castShadow = true;
    S.scene.add(leaves);
    const leafData = leafTips.map((seg) => ({
      pos: seg.to.clone().add(new THREE.Vector3(
        (leafRand() - 0.5) * 0.22,
        (leafRand() - 0.5) * 0.22,
        (leafRand() - 0.5) * 0.22,
      )),
      order: seg.order,
      scale: 0.75 + leafRand() * 0.85,
      tint: leafRand(),
    }));
    const leafColor = new THREE.Color();
    for (let i = 0; i < leafData.length; i++) {
      leafColor.setHSL(0.29 + leafData[i]!.tint * 0.05, 0.5, 0.3 + leafData[i]!.tint * 0.16);
      leaves.setColorAt(i, leafColor);
    }
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;

    S.camera.fov = 38;
    S.camera.position.set(0.8, 2.7, 6.6);
    S.target.set(0, 2.25, 0);
    const baseCam = S.camera.position.clone();
    const dummy = new THREE.Object3D();
    let visibleBranches = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        // 育つ→保つ→縮んで戻る
        const grow = on
          ? smoothstep(0.02, 0.62, ph) * (1 - smoothstep(0.9, 1, ph) * 0.92)
          : 1;
        visibleBranches = 0;
        for (const { mesh, seg } of branchMeshes) {
          if (!on) {
            // 幹と太い枝だけ
            mesh.visible = seg.radius > 0.075;
            if (mesh.visible) visibleBranches++;
            mesh.scale.set(1, 1, 1);
          } else {
            const born = clamp(grow * (maxOrder + 2) - seg.order);
            mesh.visible = born > 0.02;
            if (mesh.visible) visibleBranches++;
            mesh.scale.set(1, Math.max(0.02, born), 1);
            // 根元から伸びるよう位置を寄せる
            mesh.position.copy(seg.from).lerp(seg.to, Math.max(0.02, born) / 2);
          }
        }
        for (let i = 0; i < leafData.length; i++) {
          const leaf = leafData[i]!;
          const born = on ? clamp(grow * (maxOrder + 2) - leaf.order - 0.6) : 0.55;
          dummy.position.copy(leaf.pos);
          dummy.scale.set(leaf.scale, leaf.scale * 0.78, leaf.scale)
            .multiplyScalar(Math.max(0.0001, born));
          dummy.rotation.set(0, leaf.tint * TAU, 0);
          dummy.updateMatrix();
          leaves.setMatrixAt(i, dummy.matrix);
        }
        leaves.instanceMatrix.needsUpdate = true;
        const a = (t / LOOP) * TAU;
        S.camera.position.set(baseCam.x + Math.sin(a) * 0.7, baseCam.y + Math.sin(a * 2) * 0.1, baseCam.z);
      },
      hud(t, on) {
        return {
          tag: on ? "樹冠の空きへ枝分かれして育つ" : "幹と太い枝だけの木",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `枝 ${visibleBranches} 本 · 葉 ${leafData.length} 枚`,
          ],
        };
      },
      select: branchMeshes.slice(0, 1).map((b) => b.mesh),
    };
  },
};
export default demo;
