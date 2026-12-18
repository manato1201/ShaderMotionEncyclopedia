/* IKのポールベクター。物をつかむ腕の肘が、補助点の置き場所で
   下・外・上へ向きを変える。比較の off は「肘の向きが勝手に決まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { POLE_LOOP, elbowAngle, solveElbow } from "./three";
import type { Demo } from "../../demos/types";

const SHOULDER = new THREE.Vector3(-0.35, 1.62, 0);

function limb(mat: THREE.Material, radius: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius, 1, 8, 20), mat);
  m.castShadow = true;
  return m;
}
function placeLimb(mesh: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3, radius: number): void {
  const dir = to.clone().sub(from);
  const len = dir.length();
  mesh.position.lerpVectors(from, to, 0.5);
  mesh.scale.set(1, Math.max(0.05, len - radius * 2) / 1, 1);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

const demo: Demo = {
  id: "pole-vector-bend-plane",
  still: 1.4,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0.2, 1.3, 0), shadowExtent: 5 });
    // 体(肩の付け根)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.62, 8, 28), S.mat.ceramic("teal"));
    torso.position.set(-0.62, 1.18, 0);
    torso.scale.set(1, 1, 0.78);
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 32, 22), S.mat.ceramic("bone"));
    head.position.set(-0.62, 1.98, 0);
    head.castShadow = true;
    const hips = S.props.block(0.52, 0.85, 0.4, S.mat.ceramic("graphite"));
    hips.position.set(-0.62, 0, 0);
    S.scene.add(torso, head, hips);

    const upper = limb(S.mat.ceramic("bone"), 0.095);
    const fore = limb(S.mat.ceramic("bone"), 0.08);
    const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), S.mat.ceramic("amber"));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), S.mat.ceramic("coral"));
    hand.castShadow = true;
    S.scene.add(upper, fore, elbowBall, hand);

    // つかむ対象(棚の上の箱)と棚
    const shelf = S.props.block(1.5, 0.09, 0.8, S.mat.matte("graphite"));
    shelf.position.set(1.35, 1.02, 0);
    const shelfLeg = S.props.block(0.1, 1.02, 0.7, S.mat.matte("graphite"));
    shelfLeg.position.set(1.95, 0, 0);
    const crate = S.props.block(0.42, 0.42, 0.42, S.mat.ceramic("amber"));
    crate.position.set(1.15, 1.11, 0);
    S.scene.add(shelf, shelfLeg, crate);

    // ポール(補助点)と、肩・手・ポールの平面を示す薄い板
    const pole = new THREE.Mesh(new THREE.SphereGeometry(0.09, 22, 16), S.mat.glow("violet", 2.6));
    pole.castShadow = true;
    const poleRing = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.18, 36),
      new THREE.MeshBasicMaterial({ color: "#9a8cff", transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
    );
    S.scene.add(pole, poleRing);

    S.camera.fov = 38;
    S.camera.position.set(0.5, 1.9, 5.0);
    S.target.set(0.35, 1.35, 0);

    const target = new THREE.Vector3();
    const elbow = new THREE.Vector3();
    const polePos = new THREE.Vector3();
    let angle = 0;
    return {
      update(t, on) {
        const u = phase(t, POLE_LOOP);
        // 手は箱へ伸びて戻る往復
        const reach = 0.5 - Math.cos(u * Math.PI * 2) * 0.5;
        target.set(0.15 + reach * 0.78, 1.5 - reach * 0.12 + Math.sin(u * Math.PI * 2) * 0.1, 0.12);
        // ポールは肘の周りを回る。off では真下に固定され肘が下へ落ちる
        const poleAngle = on ? u * Math.PI * 2 : -Math.PI / 2;
        polePos.set(
          SHOULDER.x + 0.45,
          SHOULDER.y + Math.sin(poleAngle) * 0.95,
          Math.cos(poleAngle) * 0.95,
        );
        solveElbow(SHOULDER, target, polePos, elbow);
        angle = elbowAngle(SHOULDER, elbow, target);
        placeLimb(upper, SHOULDER, elbow, 0.095);
        placeLimb(fore, elbow, target, 0.08);
        elbowBall.position.copy(elbow);
        hand.position.copy(target);
        pole.position.copy(polePos);
        poleRing.position.copy(polePos);
        poleRing.lookAt(S.camera.position);
        pole.visible = poleRing.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "補助点で肘の向きを指定" : "肘は下へ落ちるだけ",
          lines: [
            `t ${fmt.sec(phase(t, POLE_LOOP) * POLE_LOOP)} / ${POLE_LOOP}s`,
            `elbow ${fmt.deg(angle)} · reach ${fmt.num(SHOULDER.distanceTo(target), 2)}m`,
          ],
        };
      },
      select: [upper, fore],
    };
  },
};
export default demo;
