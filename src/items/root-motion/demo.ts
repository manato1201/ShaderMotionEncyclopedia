
/* ルートモーション。歩幅どおりに進んで戻ってくる。off はその場で足踏みする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { ROOT, rootState } from "./three";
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
  id: "root-motion",
  still: 1.0,
  setup(S) {
    S.studio({ floor: "grid", keyAzimuth: -38, keyElevation: 46, env: 0.3, focus: new THREE.Vector3(0, 1.0, 0) });
    // 歩く道と目印の柱(進んでいることが分かる背景)
    const path = S.props.block(5.6, 0.05, 1.1, S.mat.matte("#4a4238"));
    path.position.y = 0;
    S.scene.add(path);
    for (let i = -2; i <= 2; i++) {
      const post = S.props.block(0.09, 1.1, 0.09, S.mat.matte("stone"));
      post.position.set(i * 1.25, 0, -1.15);
      S.scene.add(post);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), S.mat.glow("#ffb056", 2.2));
      lamp.position.set(i * 1.25, 1.18, -1.15);
      S.scene.add(lamp);
    }
    const rig = makeRig(S, "#2e8f6e");
    rig.group.position.y = 0.05;
    S.scene.add(rig.group);
    S.camera.fov = 40;
    S.camera.position.set(0.4, 2.0, 5.4);
    S.target.set(0, 1.0, 0);
    return {
      update(t, on) {
        const s = rootState(t, on);
        rig.group.position.x = s.x;
        rig.group.position.y = 0.05 + s.bob;
        rig.group.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        rig.legL.rotation.x = s.legSwing;
        rig.legR.rotation.x = -s.legSwing;
        rig.armL.rotation.x = -s.armSwing;
        rig.armR.rotation.x = s.armSwing;
        rig.torso.rotation.x = 0.08;
        rig.torso.rotation.y = s.legSwing * 0.18;
      },
      hud(t, on) {
        const s = rootState(t, on);
        const tt = ((t % ROOT.loop) + ROOT.loop) % ROOT.loop;
        return {
          tag: on ? "歩幅どおりに進む" : "その場歩き(足が滑る)",
          lines: [
            `t ${fmt.sec(tt)} / ${ROOT.loop}s`,
            `root x ${fmt.num(s.x)} · 速度 ${fmt.num(s.speed)} /s · 歩幅 ${ROOT.stride}`,
          ],
        };
      },
      select: [rig.group],
    };
  },
};
export default demo;
