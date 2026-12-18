/* 色ガラスの色付き影=ステンドグラス(Three.js)
   ステンドグラスの窓から光が差し、白い床に色のついた光の斑が落ちる実景。
   on では影が透過色に染まり、重なった所では色が混ざる。off では通常の
   黒い影だけになる。光の向きがゆっくり振れて、斑が床を移動する。 */
import * as THREE from "three";

export const LOOP = 6;

export type ColoredShadows = {
  group: THREE.Group;
  state: { swayDeg: number };
  update(t: number, on: boolean): void;
};

const PANES: { x: number; y: number; w: number; h: number; hex: string }[] = [
  { x: -0.78, y: 2.42, w: 0.72, h: 0.86, hex: "#d63a4a" },
  { x: 0.0, y: 2.42, w: 0.72, h: 0.86, hex: "#e8a33d" },
  { x: 0.78, y: 2.42, w: 0.72, h: 0.86, hex: "#3a7bd6" },
  { x: -0.78, y: 1.5, w: 0.72, h: 0.86, hex: "#3aa66b" },
  { x: 0.0, y: 1.5, w: 0.72, h: 0.86, hex: "#8a4fd6" },
  { x: 0.78, y: 1.5, w: 0.72, h: 0.86, hex: "#d65a9a" },
];

export function createColoredShadows(): ColoredShadows {
  const group = new THREE.Group();
  const state = { swayDeg: 0 };

  // 白い床と奥の壁
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 0.06, 6),
    new THREE.MeshStandardMaterial({ color: "#d9d1bd", roughness: 0.95 }),
  );
  floor.position.set(0.4, 0.03, 0.7);
  floor.receiveShadow = true;
  group.add(floor);
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.6),
    new THREE.MeshStandardMaterial({ color: "#cfc6b4", roughness: 0.95 }),
  );
  wall.position.set(0, 2.3, -2.3);
  wall.receiveShadow = true;
  group.add(wall);

  // ステンドグラスの窓(枠と色ガラス)。左奥に立て、光は右手前へ落ちる想定
  const windowGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: "#2c2f36", roughness: 0.6, metalness: 0.4 });
  const glassMeshes: THREE.Mesh[] = [];
  for (const pane of PANES) {
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(pane.w, pane.h, 0.03),
      new THREE.MeshStandardMaterial({
        color: pane.hex,
        emissive: pane.hex,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: 0.92,
      }),
    );
    glass.position.set(pane.x, pane.y, 0);
    windowGroup.add(glass);
    glassMeshes.push(glass);
  }
  // 枠の格子
  for (const x of [-1.17, -0.39, 0.39, 1.17]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.95, 0.07), frameMat);
    bar.position.set(x, 1.96, 0);
    bar.castShadow = true;
    windowGroup.add(bar);
  }
  for (const y of [1.03, 1.96, 2.9]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.07, 0.07), frameMat);
    bar.position.set(0, y, 0);
    bar.castShadow = true;
    windowGroup.add(bar);
  }
  for (const sx of [-1.25, 1.25]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.09), frameMat);
    leg.position.set(sx, 0.52, 0);
    leg.castShadow = true;
    windowGroup.add(leg);
  }
  windowGroup.position.set(-1.15, 0, -1.35);
  windowGroup.rotation.y = 0.42;
  group.add(windowGroup);

  // 床に落ちる色の斑(ガラスの投影)。光の方向へ引き伸ばした四角形
  const patches: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; base: THREE.Vector3; hex: string }[] = [];
  for (const pane of PANES) {
    const mat = new THREE.MeshBasicMaterial({
      color: pane.hex,
      transparent: true,
      opacity: 0.60,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pane.w * 1.3, pane.h * 2.4), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -0.42;
    mesh.renderOrder = 2;
    // 窓の位置から光の方向(右手前)へ投影した床の位置
    const base = new THREE.Vector3(
      -1.15 + pane.x * 0.92 + (pane.y - 1.0) * 1.18,
      0.075,
      -1.35 + pane.x * -0.4 + (pane.y - 1.0) * 1.38,
    );
    mesh.position.copy(base);
    group.add(mesh);
    patches.push({ mesh, mat, base, hex: pane.hex });
  }
  // 黒い影の斑(off 用)。同じ形を通常ブレンドで暗く落とす
  const shadowPatches: THREE.Mesh[] = [];
  for (const p of patches) {
    const mat = new THREE.MeshBasicMaterial({
      color: "#14161a", transparent: true, opacity: 0.42, depthWrite: false,
    });
    const mesh = new THREE.Mesh(p.mesh.geometry, mat);
    mesh.rotation.copy(p.mesh.rotation);
    mesh.position.copy(p.base);
    mesh.position.y = 0.07;
    mesh.renderOrder = 1;
    group.add(mesh);
    shadowPatches.push(mesh);
  }

  // 斑の中に立つ壺(色の光を受ける小物)
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.22, 0.58, 30),
    new THREE.MeshStandardMaterial({ color: "#e8e2d4", roughness: 0.6 }),
  );
  pot.position.set(0.95, 0.35, 0.75);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const sway = Math.sin(ph * Math.PI * 2);
      state.swayDeg = sway * 6;
      // 光の振れで斑が床をゆっくり移動する
      patches.forEach((p, i) => {
        p.mesh.position.x = p.base.x + sway * 0.22;
        p.mesh.position.z = p.base.z + sway * 0.3;
        p.mesh.visible = on;
        shadowPatches[i]!.position.x = p.mesh.position.x;
        shadowPatches[i]!.position.z = p.mesh.position.z;
        shadowPatches[i]!.visible = !on;
      });
      // ガラス自体の発光もわずかに呼吸する
      glassMeshes.forEach((g, i) => {
        const m = g.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = 0.8 + Math.sin(ph * Math.PI * 4 + i) * 0.12;
      });
    },
  };
}
