/* 一人称視点(POV)。比較の off は「三人称(後ろから見る)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "pov-shot",
  still: 2.5,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 48,
      fogNear: 10,
      fogFar: 34,
      shadowExtent: 10,
      focus: new THREE.Vector3(0, 0, -1),
    });

    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const c = S.props.column(3.4, 0.17);
      c.position.set(Math.sin(a) * 5.4, 0, Math.cos(a) * 5.4);
      S.scene.add(c);
    }
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32), S.mat.ceramic("bone"));
    orb.position.y = 1.15;
    orb.castShadow = true;
    const walker = S.props.figure("bone");
    const handGeo = new THREE.CapsuleGeometry(0.045, 0.16, 6, 16);
    const handL = new THREE.Mesh(handGeo, S.mat.ceramic("bone"));
    const handR = new THREE.Mesh(handGeo, S.mat.ceramic("bone"));
    S.scene.add(ped, orb, walker, handL, handR);
    const hero: THREE.Object3D = orb;

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
        const a = (t / 10) * Math.PI * 2;
        walker.position.set(Math.sin(a) * 3.4, 0, Math.cos(a) * 3.4);
        walker.rotation.y = a + Math.PI / 2;
        walker.visible = !on;
        handL.visible = handR.visible = on;
        if (on) {
          const p = poseAt(t, on);
          const fwd = p.target.clone().sub(p.position).normalize();
          const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
          for (const [hand, s] of [[handL, -1], [handR, 1]] as const) {
            hand.position.copy(p.position).addScaledVector(fwd, 0.55).addScaledVector(right, 0.27 * s);
            hand.position.y -= 0.24;
            hand.rotation.set(1.1, 0, 0.25 * s);
          }
        }
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "一人称(目の高さ 1.62)" : "三人称(後ろから)",
          lines: [`${on ? "目の高さ" : "カメラ高さ"} ${fmt.num(p.position.y)} · FOV ${fmt.deg(p.fov)}`,
            on ? "見る点は 0.55 rad 先" : "後ろ 2.6 から人物を見る"],
        };
      },
      select: [hero],
      backstage: {
        position: new THREE.Vector3(-9.5, 6.5, 8.5),
        target: new THREE.Vector3(0, 1, -1),
      },
    };
  },
};
export default demo;
