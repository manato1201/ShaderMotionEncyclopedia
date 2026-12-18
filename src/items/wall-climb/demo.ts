
/* 壁登り。レンガ壁の出っ張りを手足交互に掛けて登り、降りてくる。off は滑り落ちる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { CLIMB, climbState } from "./three";
import type { Demo, Stage } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

type Rig = {
  group: THREE.Group;
  armL: THREE.Group; armR: THREE.Group;
  legL: THREE.Group; legR: THREE.Group;
  torso: THREE.Group;
};
/** 関節で動かせるマネキン(高さ約1.7、+z を向く)。肩・股関節・胴が回る */
function makeRig(S: Stage, color: string): Rig {
  const group = new THREE.Group();
  const m = S.mat.ceramic(color);
  const joint = S.mat.ceramic("stone");
  const torso = new THREE.Group();
  torso.position.y = 0.88;
  const chest = new THREE.Mesh(torsoGeometry(0.17, 0.34), m);
  chest.position.y = 0.30;
  chest.scale.set(1.15, 1, 0.78);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), joint);
  hips.scale.set(1.2, 0.7, 0.9);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 18), m);
  head.scale.set(0.92, 1.12, 1);
  head.position.y = 0.74;
  torso.add(chest, hips, head);
  group.add(torso);
  const limb = (x: number, y: number, r: number, len: number, parent: THREE.Group) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(r > 0.07 ? legGeometry(r, len, "z") : armGeometry(r, len), m);
    mesh.position.y = -(len / 2 + r * 0.6);
    mesh.castShadow = true;
    pivot.add(mesh);
    parent.add(pivot);
    return pivot;
  };
  const armL = limb(-0.30, 0.52, 0.06, 0.5, torso);
  const armR = limb(0.30, 0.52, 0.06, 0.5, torso);
  const legL = limb(-0.13, 0, 0.085, 0.62, group);
  legL.position.y = 0.88;
  const legR = limb(0.13, 0, 0.085, 0.62, group);
  legR.position.y = 0.88;
  group.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return { group, armL, armR, legL, legR, torso };
}

const demo: Demo = {
  id: "wall-climb",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 44, env: 0.3, focus: new THREE.Vector3(0, 1.7, -0.6) });
    // レンガ壁と登るための出っ張り
    const wall = S.props.block(3.4, 4.0, 0.35, S.mat.matte("#8a4a38"));
    wall.position.set(0, 0, -1.05);
    S.scene.add(wall);
    const ledgeMat = S.mat.matte("#c9b8a3");
    for (let i = 0; i < 9; i++) {
      const y = 0.45 + i * 0.38;
      for (const dx of [-0.42, 0.42]) {
        const ledge = S.props.block(0.34, 0.09, 0.22, ledgeMat);
        ledge.position.set(dx + (i % 2 === 0 ? 0.1 : -0.1), y, -0.78);
        S.scene.add(ledge);
      }
    }
    const topBar = S.props.block(3.6, 0.22, 0.5, S.mat.matte("graphite"));
    topBar.position.set(0, 3.95, -1.0);
    S.scene.add(topBar);
    const rig = makeRig(S, "#3f7fbf");
    rig.group.position.set(0, 0, -0.42);
    rig.group.rotation.y = Math.PI;
    S.scene.add(rig.group);
    const mat1 = S.props.block(1.6, 0.09, 0.9, S.mat.matte("#2e6f5e"));
    mat1.position.set(0, 0, -0.3);
    S.scene.add(mat1);
    S.camera.fov = 40;
    S.camera.position.set(2.6, 2.1, 4.6);
    S.target.set(0, 1.8, -0.7);
    return {
      update(t, on) {
        const s = climbState(t, on);
        rig.group.position.y = 0.09 + s.height;
        rig.group.position.z = on ? -0.42 : -0.3;
        rig.torso.rotation.x = on ? 0.32 : 0.12;
        // 対角の手足を交互に: 右手と左足が組
        const swing = s.limb * (on ? 0.55 : 0.9);
        rig.armR.rotation.x = -2.75 + swing;
        rig.armL.rotation.x = -2.75 - swing;
        rig.legL.rotation.x = -0.85 + swing * 0.8;
        rig.legR.rotation.x = -0.85 - swing * 0.8;
        rig.armL.rotation.z = 0.35;
        rig.armR.rotation.z = -0.35;
      },
      hud(t, on) {
        const s = climbState(t, on);
        const tt = ((t % CLIMB.loop) + CLIMB.loop) % CLIMB.loop;
        return {
          tag: on ? "手足を交互に登る" : "滑り落ちる",
          lines: [`t ${fmt.sec(tt)} / ${CLIMB.loop}s`, `高さ ${fmt.num(s.height)} · ${s.phaseLabel}`],
        };
      },
      select: [rig.group],
    };
  },
};
export default demo;
