
/* 投げてキャッチ。二人がボールを投げ合う。off は地面を転がる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { THROW, throwState } from "./three";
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
  id: "throw-catch",
  still: 0.85,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 46, env: 0.3, focus: new THREE.Vector3(0, 1.2, 0) });
    const court = S.props.block(5.2, 0.06, 2.0, S.mat.matte("#7a8a5a"));
    court.position.y = 0;
    S.scene.add(court);
    const rigA = makeRig(S, "#c7503f");
    rigA.group.position.set(-1.6, 0.06, 0);
    rigA.group.rotation.y = Math.PI / 2;
    S.scene.add(rigA.group);
    const rigB = makeRig(S, "#3f7fbf");
    rigB.group.position.set(1.6, 0.06, 0);
    rigB.group.rotation.y = -Math.PI / 2;
    S.scene.add(rigB.group);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 24), S.mat.ceramic("#e8e2d4"));
    ball.castShadow = true;
    S.scene.add(ball);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 40), S.mat.matte("#c7503f"));
    ball.add(seam);
    S.camera.fov = 40;
    S.camera.position.set(0, 2.1, 5.6);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        const s = throwState(t, on);
        ball.position.set(s.x, s.y, 0);
        ball.rotation.z = -s.x * 2.2;
        rigA.armR.rotation.x = s.armA;
        rigA.armL.rotation.x = s.armA * 0.55;
        rigB.armR.rotation.x = s.armB;
        rigB.armL.rotation.x = s.armB * 0.55;
        rigA.group.position.y = 0.06 - s.dipA;
        rigB.group.position.y = 0.06 - s.dipB;
        rigA.torso.rotation.x = -s.armA * 0.08;
        rigB.torso.rotation.x = -s.armB * 0.08;
      },
      hud(t, on) {
        const s = throwState(t, on);
        const tt = ((t % THROW.loop) + THROW.loop) % THROW.loop;
        return {
          tag: on ? "放物線で投げてキャッチ" : "地面を転がるボール",
          lines: [
            `t ${fmt.sec(tt)} / ${THROW.loop}s`,
            s.flying ? `飛行中 高さ ${fmt.num(s.y)} · 横速度 ${fmt.num(s.speed)} /s` : "保持中",
          ],
        };
      },
      select: [ball],
    };
  },
};
export default demo;
