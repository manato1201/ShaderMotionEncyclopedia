/* リロード。構えた銃のマガジンを落とし、新しいマガジンを挿して再び構える。
   比較の off は「マガジンが一瞬で入れ替わる」動き。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { mod } from "../../kit/math";
import { AIM, LOOP, reloadState } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";

/** 2 点の間へカプセルを張る(手足の骨) */
function limb(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(dir.length(), 1e-4);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.scale.set(1, len, 1);
}
function capsule(r: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(r > 0.12 ? torsoGeometry(r, 1) : limbGeometry(r, 1).rotateX(Math.PI), mat);
  m.castShadow = true;
  return m;
}

const demo: Demo = {
  id: "reload-motion",
  still: 1.9,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0.3, 1.1, 0) });
    const cloth = S.mat.ceramic("#4d5d43");
    const skin = S.mat.ceramic("#e8c39a");
    const dark = S.mat.matte("#2c3138");
    // 体(脚は構えの姿勢で固定)
    const hip = new THREE.Vector3(0, 0.92, 0);
    const chest = new THREE.Vector3(0.06, 1.42, 0);
    const torso = capsule(0.17, cloth);
    limb(torso, hip, chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 20), skin);
    head.position.set(0.10, 1.68, 0);
    head.scale.set(0.92, 1.12, 0.95);
    head.castShadow = true;
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), S.mat.plastic("#3c4a3a"));
    helmet.position.set(0.10, 1.71, 0);
    helmet.castShadow = true;
    const legFL = capsule(0.085, dark), legFR = capsule(0.085, dark);
    const shinFL = capsule(0.065, dark), shinFR = capsule(0.065, dark);
    limb(legFL, new THREE.Vector3(0, 0.92, 0.13), new THREE.Vector3(0.16, 0.5, 0.17));
    limb(shinFL, new THREE.Vector3(0.16, 0.5, 0.17), new THREE.Vector3(0.20, 0.09, 0.18));
    limb(legFR, new THREE.Vector3(0, 0.92, -0.13), new THREE.Vector3(-0.14, 0.5, -0.17));
    limb(shinFR, new THREE.Vector3(-0.14, 0.5, -0.17), new THREE.Vector3(-0.24, 0.09, -0.18));
    const upperL = capsule(0.06, cloth), foreL = capsule(0.05, skin);
    const upperR = capsule(0.06, cloth), foreR = capsule(0.05, skin);
    const pouchMesh = S.props.block(0.16, 0.24, 0.09, S.mat.matte("#5d6b4a"));
    pouchMesh.position.copy(AIM.pouch).y -= 0.04;
    S.scene.add(torso, head, helmet, legFL, legFR, shinFL, shinFR, upperL, foreL, upperR, foreR, pouchMesh);
    // 銃(レシーバー・銃身・ストック・照準・グリップ)
    const gun = new THREE.Group();
    const gunMat = S.mat.metal("#22262c");
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.07), gunMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 12), gunMat);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.46, 0.015, 0);
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.085, 0.075), S.mat.matte("#343a42"));
    handguard.position.set(0.36, 0, 0);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.10, 0.06), S.mat.matte("#3a4149"));
    stock.position.set(-0.38, -0.03, 0);
    stock.rotation.z = 0.12;
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.05), gunMat);
    sight.position.set(0.02, 0.10, 0);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.055), gunMat);
    grip.position.set(-0.20, -0.12, 0);
    grip.rotation.z = 0.35;
    const boltMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), S.mat.metal("stone"));
    boltMesh.position.set(-0.05, 0.045, 0.055);
    gun.add(receiver, barrel, handguard, stock, sight, grip, boltMesh);
    gun.traverse((c) => { if ((c as THREE.Mesh).isMesh) c.castShadow = true; });
    gun.position.copy(AIM.gun);
    S.scene.add(gun);
    // マガジン(装着用と落下用)
    const magGeo = new THREE.BoxGeometry(0.095, 0.34, 0.065);
    const mag = new THREE.Mesh(magGeo, S.mat.metal("#3d454f"));
    mag.castShadow = true;
    const droppedMat = new THREE.MeshStandardMaterial({ color: "#3d454f", roughness: 0.4, metalness: 0.8, transparent: true });
    const dropped = new THREE.Mesh(magGeo, droppedMat);
    dropped.castShadow = true;
    S.scene.add(mag, dropped);
    // 落ちる空マガジンの残像
    const dropGhosts: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Mesh(magGeo, new THREE.MeshBasicMaterial({
        color: "#9fb4c8", transparent: true, opacity: 0.32 - i * 0.09, depthWrite: false,
      }));
      dropGhosts.push(g);
      S.scene.add(g);
    }
    // 的と土嚢
    const target = new THREE.Group();
    const board = S.props.block(0.7, 0.9, 0.05, S.mat.ceramic("#e8e2d4"));
    board.position.y = 0.75;
    const bull = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), S.mat.plastic("#c23b2e"));
    bull.position.set(0, 0.85, -0.03);
    bull.rotation.y = Math.PI;
    target.add(board, bull);
    target.position.set(3.1, 0, -0.4);
    target.rotation.y = -Math.PI / 2 + 0.15;
    S.scene.add(target);
    for (let i = 0; i < 4; i++) {
      const bag = S.props.block(0.75, 0.22, 0.4, S.mat.matte("#7a6f52"));
      bag.position.set(1.7, 0.11 + Math.floor(i / 2) * 0.22, -1.15 + (i % 2) * 0.45);
      bag.rotation.y = 0.2;
      S.scene.add(bag);
    }
    S.camera.fov = 38;
    S.camera.position.set(1.45, 1.8, 2.65);
    S.target.set(0.3, 1.22, 0);
    const shoulderL = new THREE.Vector3(0.06, 1.44, 0.24);
    const shoulderR = new THREE.Vector3(0.06, 1.44, -0.24);
    return {
      update(t, on) {
        const s = reloadState(t, on);
        gun.rotation.z = s.gunTilt;
        gun.position.copy(AIM.gun).y += s.gunTilt * 0.18;
        boltMesh.position.x = -0.05 - s.bolt * 0.14;
        mag.position.copy(s.magPos);
        mag.rotation.z = s.magTilt;
        mag.visible = s.magVisible;
        dropped.position.copy(s.droppedPos);
        dropped.rotation.set(1.2, 0.4, 0.3);
        droppedMat.opacity = s.droppedOpacity;
        dropped.visible = s.droppedOpacity > 0.01;
        dropGhosts.forEach((g, i) => {
          const gs = reloadState(t - (i + 1) * 0.09, on);
          g.position.copy(gs.droppedPos);
          g.rotation.copy(dropped.rotation);
          g.visible = gs.droppedOpacity > 0.01 && s.droppedOpacity > 0.01;
        });
        const elbowL = shoulderL.clone().lerp(s.handL, 0.5).add(new THREE.Vector3(-0.05, -0.16, 0.10));
        const elbowR = shoulderR.clone().lerp(s.handR, 0.5).add(new THREE.Vector3(-0.10, -0.14, -0.08));
        limb(upperL, shoulderL, elbowL);
        limb(foreL, elbowL, s.handL);
        limb(upperR, shoulderR, elbowR);
        limb(foreR, elbowR, s.handR);
      },
      hud(t, on) {
        const s = reloadState(t, on);
        return {
          tag: on ? "マガジンを替えるリロード" : "一瞬で入れ替わる",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · ${s.phase}`,
            `銃の傾き ${fmt.deg(s.gunTilt * 180 / Math.PI)} · ボルト ${fmt.pct(s.bolt)}`,
          ],
        };
      },
      select: [gun],
    };
  },
};
export default demo;
