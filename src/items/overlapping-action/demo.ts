/* 節ごとに遅れて動く。5 節の列が左右へ振れ、先の節ほど遅れて同じ動きをなぞる。off は一体。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DELAY, LINKS, linkAngle } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "overlapping-action",
  still: 1.6,
  setup(S) {
    S.studio({ keyAzimuth: -28, keyElevation: 52, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.55, 0.5, "teal");
    S.scene.add(ped);
    const top = ped.userData.top as number;
    const joints: THREE.Group[] = [];
    const root = new THREE.Group();
    root.position.y = top + 0.03;
    S.scene.add(root);
    let parent: THREE.Object3D = root;
    for (let i = 0; i < LINKS; i++) {
      const joint = new THREE.Group();
      if (i > 0) joint.position.y = 0.34;
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.06 - i * 0.006, 0.26, 8, 18), S.mat.ceramic(i === LINKS - 1 ? "teal" : "bone"));
      seg.position.y = 0.17;
      seg.castShadow = true;
      joint.add(seg);
      parent.add(joint);
      joints.push(joint);
      parent = joint;
    }
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), S.mat.glow("teal", 2.4));
    tip.position.y = 0.36;
    parent.add(tip);
    S.camera.fov = 36;
    S.camera.position.set(0.3, 1.7, 4.8);
    S.target.set(0, 1.2, 0);
    return {
      update(t, on) {
        // 各節の絶対角度との差を相対回転にする
        let prev = 0;
        joints.forEach((j, i) => {
          const a = linkAngle(i, t, on);
          j.rotation.z = -THREE.MathUtils.degToRad(a - prev);
          prev = a;
        });
      },
      hud(t, on) {
        return {
          tag: on ? "節ごとに遅れて追う" : "全部の節が一体で動く",
          lines: [
            `根元 ${fmt.deg(linkAngle(0, t, on), 0)} · 先端 ${fmt.deg(linkAngle(LINKS - 1, t, on), 0)}`,
            on ? `遅れ ${DELAY}s / 節 · 合計 ${fmt.num(DELAY * (LINKS - 1))}s` : "遅れ 0s",
          ],
        };
      },
      select: [root],
      backstage: { position: new THREE.Vector3(-4.2, 3.2, 3.8), target: new THREE.Vector3(0, 1, 0) },
    };
  },
};
export default demo;
